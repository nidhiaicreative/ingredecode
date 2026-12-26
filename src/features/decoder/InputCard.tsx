import { useRef, useState, type ClipboardEvent, type DragEvent } from "react";
import { Camera, ImagePlus, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SAMPLE_CHIPS, type SampleChip } from "./example";
import { formatBytes, processImageFile, type AttachedImage } from "./image";
import { CHECK_FOR_OPTIONS } from "./schema";
import { ToggleGroup } from "./ToggleGroup";
import type { Toggles } from "./useDecoder";

type Props = {
  input: string;
  onInput: (v: string) => void;
  image: AttachedImage | null;
  onImage: (img: AttachedImage | null) => void;
  toggles: Toggles;
  onToggles: (t: Toggles) => void;
  onSubmit: () => void;
  isLoading: boolean;
};

export function InputCard({
  input,
  onInput,
  image,
  onImage,
  toggles,
  onToggles,
  onSubmit,
  isLoading,
}: Props) {
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [imageBusy, setImageBusy] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const canSubmit = (input.trim().length >= 3 || Boolean(image)) && !isLoading && !imageBusy;

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setImageError(null);
    setImageBusy(true);
    try {
      const processed = await processImageFile(file);
      onImage(processed);
    } catch (err) {
      setImageError(
        err instanceof Error ? err.message : "Could not load that image. Try a JPG or PNG.",
      );
    } finally {
      setImageBusy(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset so selecting the same photo twice still fires onChange.
    e.target.value = "";
    void handleFile(file);
  };

  const handleSampleClick = (chip: SampleChip) => {
    setImageError(null);
    onImage(null);
    onInput(chip.text);
    onToggles({ ...toggles, productType: chip.productType });
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          void handleFile(file);
          return;
        }
      }
    }
  };

  return (
    <div
      className={cn(
        "rounded-2xl border bg-card p-5 shadow-[var(--shadow-quiet)] transition-colors sm:p-6",
        isDragging ? "border-primary bg-accent/20" : "border-border",
      )}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      {/* 1-Click Sample Chips */}
      <div className="mb-4">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Quick samples
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {SAMPLE_CHIPS.map((chip) => {
            const active = input.trim() === chip.text.trim() && !image;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => handleSampleClick(chip)}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  active
                    ? "border-primary/40 bg-accent text-accent-foreground shadow-[var(--shadow-quiet)]"
                    : "border-border bg-secondary/50 text-foreground hover:border-primary/30 hover:bg-secondary",
                )}
              >
                <span aria-hidden>{chip.emoji}</span>
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Text input header */}
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="ingredient-input"
          className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground"
        >
          Ingredient list or label photo
        </label>
        {input.length > 0 || image ? (
          <button
            type="button"
            onClick={() => {
              onInput("");
              onImage(null);
              setImageError(null);
            }}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            Clear
          </button>
        ) : null}
      </div>

      <textarea
        id="ingredient-input"
        value={input}
        onChange={(e) => onInput(e.target.value)}
        onPaste={handlePaste}
        rows={6}
        maxLength={4000}
        placeholder={
          image
            ? "Optional: add any extra notes or product name for context…"
            : "Paste the ingredient list here — or snap/upload a label photo below…"
        }
        className="mt-3 block w-full resize-y rounded-lg border border-input bg-background px-4 py-3 font-sans text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 focus:ring-offset-0"
      />

      {/* Hidden file inputs for gallery & mobile rear camera */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileInputChange}
        className="sr-only"
        aria-label="Take a photo of the ingredient label"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/heic,image/heif"
        onChange={handleFileInputChange}
        className="sr-only"
        aria-label="Upload an ingredient label photo or screenshot"
      />

      {/* Photo / Screenshot Upload Bar & Preview */}
      <div className="mt-3">
        {image ? (
          <div className="flex items-center gap-3 rounded-xl border border-primary/25 bg-accent/35 p-3">
            <img
              src={image.previewUrl}
              alt="Uploaded ingredient label preview"
              className="h-16 w-16 shrink-0 rounded-lg border border-border object-cover bg-background"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {image.fileName || "Label image attached"}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Ready to scan &middot; {formatBytes(image.sizeBytes)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onImage(null);
                setImageError(null);
              }}
              aria-label="Remove attached image"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border bg-secondary/35 px-3.5 py-2.5">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              disabled={imageBusy}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent/40 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {imageBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" aria-hidden />
              ) : (
                <Camera className="h-3.5 w-3.5 text-primary" aria-hidden />
              )}
              <span>Take photo</span>
            </button>
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              disabled={imageBusy}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent/40 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ImagePlus className="h-3.5 w-3.5 text-primary" aria-hidden />
              <span>Upload screenshot</span>
            </button>
            <span className="text-xs text-muted-foreground">
              {isDragging
                ? "Drop label image here…"
                : "or drag, drop, or paste an image"}
            </span>
          </div>
        )}
        {imageError ? (
          <p role="alert" className="mt-2 text-xs text-destructive">
            {imageError}
          </p>
        ) : null}
      </div>

      {/* Check for: context pills */}
      <div className="mt-5">
        <span
          id="check-for-label"
          className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground"
        >
          Check for:
        </span>
        <div
          role="radiogroup"
          aria-labelledby="check-for-label"
          className="mt-2 flex flex-wrap gap-2"
        >
          {CHECK_FOR_OPTIONS.map((opt) => {
            const active = toggles.checkFor === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onToggles({ ...toggles, checkFor: opt.value })}
                className={cn(
                  "min-h-9 rounded-full border px-3.5 text-sm transition-colors duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-[var(--shadow-quiet)]"
                    : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Existing mode toggles */}
      <div className="mt-5 flex flex-wrap gap-4 sm:gap-5">
        <ToggleGroup
          label="Language"
          value={toggles.language}
          onChange={(v) => onToggles({ ...toggles, language: v })}
          options={[
            { value: "en", label: "English" },
            { value: "hinglish", label: "Hinglish" },
          ]}
        />
        <ToggleGroup
          label="Explanation"
          value={toggles.style}
          onChange={(v) => onToggles({ ...toggles, style: v })}
          options={[
            { value: "simple", label: "Simple" },
            { value: "detailed", label: "Detailed" },
          ]}
        />
        <ToggleGroup
          label="Product type"
          value={toggles.productType}
          onChange={(v) => onToggles({ ...toggles, productType: v })}
          options={[
            { value: "food", label: "Food" },
            { value: "skincare", label: "Skincare" },
            { value: "medicine", label: "Medicine" },
          ]}
        />
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          {image ? "Photo attached" : `${input.length}/4000`}
        </p>
        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit}
          className="group relative inline-flex min-h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-all duration-150 hover:opacity-95 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span className="pointer-events-none">
            {isLoading ? "Decoding…" : image ? "Scan & decode" : "Decode ingredients"}
          </span>
          {isLoading ? (
            <span className="pointer-events-none absolute inset-x-4 bottom-1 h-px overflow-hidden">
              <span className="block h-full w-1/3 animate-[slide_1.2s_ease-in-out_infinite] bg-primary-foreground/70" />
            </span>
          ) : null}
        </button>
      </div>
      <style>{`
        @keyframes slide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(400%); }
        }
      `}</style>
    </div>
  );
}
