import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import type { DecodeResult } from "./schema";
import { buildWhatsAppUrl, formatShareSummary } from "./share";

type Props = { data: DecodeResult };

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for restricted webviews.
    }
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export function ShareActions({ data }: Props) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const summaryText = formatShareSummary(data);
  const whatsappUrl = buildWhatsAppUrl(summaryText);

  const handleCopy = async () => {
    setCopyError(false);
    const ok = await copyTextToClipboard(summaryText);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } else {
      setCopyError(true);
    }
  };

  return (
    <div className="rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-[var(--shadow-quiet)] sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Share this breakdown
          </span>
          <p className="mt-1 text-sm text-muted-foreground">
            Send a clean summary to family or save it for your next shop.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Share2 className="h-4 w-4" aria-hidden />
            <span>Share on WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-primary" aria-hidden />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-muted-foreground" aria-hidden />
                <span>Copy Summary</span>
              </>
            )}
          </button>
        </div>
      </div>
      {copyError ? (
        <p role="alert" className="mt-3 text-xs text-destructive">
          Could not copy automatically. Try using Share on WhatsApp instead.
        </p>
      ) : null}
    </div>
  );
}
