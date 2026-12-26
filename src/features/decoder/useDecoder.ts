import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { decodeIngredients } from "@/lib/gemini.functions";
import type { AttachedImage } from "./image";
import type {
  CheckFor,
  DecodeResult,
  ExplanationStyle,
  ImageInput,
  Language,
  ProductType,
} from "./schema";

export type Toggles = {
  language: Language;
  style: ExplanationStyle;
  productType: ProductType;
  checkFor: CheckFor;
};

export const defaultToggles: Toggles = {
  language: "en",
  style: "simple",
  productType: "food",
  checkFor: "general",
};

export type DecoderState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "success"; data: DecodeResult }
  | { kind: "error"; code: string; message: string };

type DecodePayload = {
  input: string;
  image?: ImageInput;
  toggles: Toggles;
};

export function useDecoder() {
  const [input, setInput] = useState("");
  const [image, setImage] = useState<AttachedImage | null>(null);
  const [toggles, setToggles] = useState<Toggles>(defaultToggles);

  const mutation = useMutation({
    mutationFn: async (payload: DecodePayload) => {
      const result = await decodeIngredients({ data: payload });
      if (!result.ok) {
        throw Object.assign(new Error(result.message), { code: result.code });
      }
      return result.data;
    },
  });

  const state: DecoderState = mutation.isPending
    ? { kind: "loading" }
    : mutation.isError
      ? {
          kind: "error",
          code: (mutation.error as { code?: string })?.code ?? "network",
          message: (mutation.error as Error)?.message ?? "Something went wrong.",
        }
      : mutation.isSuccess && mutation.data
        ? { kind: "success", data: mutation.data }
        : { kind: "idle" };

  const buildPayload = (): DecodePayload | null => {
    const trimmed = input.trim();
    if (!image && trimmed.length < 3) return null;
    return {
      input: trimmed,
      image: image
        ? {
            data: image.data,
            mimeType: image.mimeType,
            fileName: image.fileName,
          }
        : undefined,
      toggles,
    };
  };

  const submit = () => {
    const payload = buildPayload();
    if (!payload) return;
    mutation.mutate(payload);
  };

  const retry = () => {
    const payload = buildPayload();
    if (!payload) return;
    mutation.mutate(payload);
  };

  const reset = () => {
    setInput("");
    setImage(null);
    mutation.reset();
  };

  return {
    input,
    setInput,
    image,
    setImage,
    toggles,
    setToggles,
    state,
    submit,
    retry,
    reset,
  };
}
