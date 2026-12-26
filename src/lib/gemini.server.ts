import { buildSystemPrompt, buildUserPrompt } from "@/features/decoder/prompt";
import {
  decodeResultSchema,
  type DecodeInput,
  type DecodeResult,
} from "@/features/decoder/schema";

const DEFAULT_GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

export class GeminiError extends Error {
  constructor(
    message: string,
    public code: "config" | "network" | "rate_limited" | "upstream" | "parse",
    public status?: number,
  ) {
    super(message);
    this.name = "GeminiError";
  }
}

type GeminiPart =
  | { text: string; thought?: boolean }
  | { inline_data: { mime_type: string; data: string } };

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string; thought?: boolean }>;
    };
    finishReason?: string;
  }>;
  promptFeedback?: {
    blockReason?: string;
  };
  error?: {
    message?: string;
    status?: string;
    code?: number;
  };
};

function stripDataUrlPrefix(value: string): string {
  const comma = value.indexOf(",");
  if (value.startsWith("data:") && comma >= 0) {
    return value.slice(comma + 1).trim();
  }
  return value.trim();
}

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  // Strip common code fences the model might slip in.
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fenced ? fenced[1] : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    // Try to find the outermost {...} object.
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1));
    }
    throw new GeminiError("Model returned non-JSON output.", "parse");
  }
}

function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const baseUrl = (process.env.GEMINI_API_BASE_URL?.trim() || DEFAULT_GEMINI_BASE_URL).replace(
    /\/+$/,
    "",
  );
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;

  if (!apiKey) {
    throw new GeminiError(
      "Gemini API is not configured. Set GEMINI_API_KEY in your .env file (optionally GEMINI_MODEL and GEMINI_API_BASE_URL).",
      "config",
    );
  }

  return { apiKey, baseUrl, model };
}

async function callGemini(input: DecodeInput, stricter = false): Promise<string> {
  const { apiKey, baseUrl, model } = getGeminiConfig();

  const endpoint = `${baseUrl}/models/${encodeURIComponent(model)}:generateContent`;
  const userPrompt = buildUserPrompt(input);
  const systemPrompt =
    buildSystemPrompt() +
    (stricter
      ? " Your previous response was not valid JSON matching the required schema. This time return ONLY the valid JSON object, nothing else."
      : "");

  const userParts: GeminiPart[] = [{ text: userPrompt }];
  if (input.image) {
    userParts.push({
      inline_data: {
        mime_type: input.image.mimeType,
        data: stripDataUrlPrefix(input.image.data),
      },
    });
  }

  let response: Response;
  const maxAttempts = 2;
  for (let attempt = 1; ; attempt++) {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: userParts,
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    });

    // Retry once on transient Gemini 503/500 demand spikes.
    if (
      (response.status === 503 || response.status === 500) &&
      attempt < maxAttempts
    ) {
      await new Promise((resolve) => setTimeout(resolve, 900));
      continue;
    }
    break;
  }

  if (response.status === 429) {
    throw new GeminiError("Rate limited by Gemini API.", "rate_limited", 429);
  }

  if (!response.ok) {
    const bodyText = await response.text().catch(() => "");
    let detail = bodyText.slice(0, 240);
    try {
      const parsedError = JSON.parse(bodyText) as GeminiResponse;
      if (parsedError.error?.message) {
        detail = parsedError.error.message;
      }
    } catch {
      // Keep raw snippet.
    }

    if (
      response.status === 401 ||
      response.status === 403 ||
      /api key/i.test(detail)
    ) {
      throw new GeminiError(
        `Gemini API key error (${response.status}): ${detail}`,
        "config",
        response.status,
      );
    }

    throw new GeminiError(
      `Gemini API responded ${response.status}: ${detail}`,
      "upstream",
      response.status,
    );
  }

  const body = (await response.json()) as GeminiResponse;
  if (body.promptFeedback?.blockReason) {
    throw new GeminiError(
      `Gemini blocked the request (${body.promptFeedback.blockReason}).`,
      "upstream",
    );
  }

  const candidate = body.candidates?.[0];
  const parts = candidate?.content?.parts ?? [];
  const content = parts
    .filter((part) => !part.thought && typeof part.text === "string")
    .map((part) => part.text ?? "")
    .join("")
    .trim();

  if (!content) {
    const reason = candidate?.finishReason;
    throw new GeminiError(
      reason
        ? `Gemini returned an empty response (finish reason: ${reason}).`
        : "Gemini API returned an empty response.",
      "upstream",
    );
  }

  return content;
}

export async function decodeIngredientsServer(input: DecodeInput): Promise<DecodeResult> {
  let raw: string;
  try {
    raw = await callGemini(input, false);
  } catch (err) {
    if (err instanceof GeminiError) throw err;
    throw new GeminiError(
      err instanceof Error ? err.message : "Unknown network error.",
      "network",
    );
  }

  try {
    return decodeResultSchema.parse(extractJson(raw));
  } catch {
    // One retry with a stricter system prompt.
    let retry: string;
    try {
      retry = await callGemini(input, true);
    } catch (err) {
      if (err instanceof GeminiError) throw err;
      throw new GeminiError(
        err instanceof Error ? err.message : "Unknown network error.",
        "network",
      );
    }
    try {
      return decodeResultSchema.parse(extractJson(retry));
    } catch {
      throw new GeminiError(
        "Model returned a response that didn't match the expected shape.",
        "parse",
      );
    }
  }
}
