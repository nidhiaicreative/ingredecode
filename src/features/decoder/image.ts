import type { AllowedImageMime, ImageInput } from "./schema";

export type AttachedImage = ImageInput & {
  previewUrl: string;
  sizeBytes: number;
};

const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.84;
const DIRECT_PASS_MAX_BYTES = 1_500_000;
const FINAL_MAX_BYTES = 4_500_000;

const SUPPORTED_MIME = new Set<AllowedImageMime>([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

function inferMimeType(file: File): AllowedImageMime | null {
  const normalized = file.type.toLowerCase();
  if (normalized === "image/jpg") return "image/jpeg";
  if (SUPPORTED_MIME.has(normalized as AllowedImageMime)) {
    return normalized as AllowedImageMime;
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".heic")) return "image/heic";
  if (lower.endsWith(".heif")) return "image/heif";
  return null;
}

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Could not read that image file."));
    reader.readAsDataURL(file);
  });
}

function stripDataUrlPrefix(dataUrl: string): string {
  const comma = dataUrl.indexOf(",");
  return comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(
        new Error(
          "Could not decode this image format. Try a JPG, PNG, or WebP screenshot.",
        ),
      );
    img.src = src;
  });
}

function estimateBase64Bytes(base64: string): number {
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding);
}

/**
 * Validates, optionally resizes on canvas (for crisp & fast mobile uploads),
 * and returns a base64 image payload ready for the Gemini vision endpoint.
 */
export async function processImageFile(file: File): Promise<AttachedImage> {
  const mimeType = inferMimeType(file);
  if (!mimeType) {
    throw new Error("Please select a JPG, PNG, WebP, or HEIC image.");
  }

  const rawDataUrl = await readAsDataUrl(file);

  // Small standard web images can pass through untouched to preserve crisp text OCR.
  if (
    file.size <= DIRECT_PASS_MAX_BYTES &&
    (mimeType === "image/png" || mimeType === "image/webp" || mimeType === "image/jpeg")
  ) {
    const base64 = stripDataUrlPrefix(rawDataUrl);
    return {
      data: base64,
      mimeType,
      fileName: file.name || "label-image",
      previewUrl: rawDataUrl,
      sizeBytes: estimateBase64Bytes(base64),
    };
  }

  // Attempt canvas resize/compress to JPEG for large mobile camera shots or screenshots.
  try {
    const img = await loadHtmlImage(rawDataUrl);
    let { width, height } = img;
    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      const scale = MAX_DIMENSION / Math.max(width, height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, width);
    canvas.height = Math.max(1, height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");

    // White background so transparent PNG screenshots stay legible as JPEG.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const compressedDataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
    const base64 = stripDataUrlPrefix(compressedDataUrl);
    const sizeBytes = estimateBase64Bytes(base64);

    if (sizeBytes > FINAL_MAX_BYTES) {
      throw new Error(
        "That photo is still too large after compressing. Try cropping closer to the ingredient list.",
      );
    }

    return {
      data: base64,
      mimeType: "image/jpeg",
      fileName: file.name || "label-photo.jpg",
      previewUrl: compressedDataUrl,
      sizeBytes,
    };
  } catch (err) {
    // Allow direct HEIC/HEIF only if within size limit; Gemini supports image/heic & image/heif.
    if (
      (mimeType === "image/heic" || mimeType === "image/heif") &&
      file.size <= FINAL_MAX_BYTES
    ) {
      const base64 = stripDataUrlPrefix(rawDataUrl);
      return {
        data: base64,
        mimeType,
        fileName: file.name || "label-photo.heic",
        previewUrl: rawDataUrl,
        sizeBytes: estimateBase64Bytes(base64),
      };
    }
    throw err instanceof Error
      ? err
      : new Error("Could not process this image. Try a JPG or PNG photo.");
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}
