import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type { HealthCategory, ProductType } from "./schema";
import { getFrequencyGuide } from "./suitability";

const CATEGORY_META: Record<
  HealthCategory,
  { label: string; tone: string; chip: string }
> = {
  safe: {
    label: "Generally safe",
    tone: "text-tint-safe-fg",
    chip: "bg-tint-safe-bg text-tint-safe-fg border-tint-safe-border",
  },
  moderate: {
    label: "Mostly fine",
    tone: "text-tint-moderate-fg",
    chip: "bg-tint-moderate-bg text-tint-moderate-fg border-tint-moderate-border",
  },
  caution: {
    label: "Use with care",
    tone: "text-tint-caution-fg",
    chip: "bg-tint-caution-bg text-tint-caution-fg border-tint-caution-border",
  },
  avoid: {
    label: "Consider avoiding",
    tone: "text-tint-avoid-fg",
    chip: "bg-tint-avoid-bg text-tint-avoid-fg border-tint-avoid-border",
  },
};

type Props = {
  score: number;
  category: HealthCategory;
  productType?: ProductType;
};

export function HealthMeter({ score, category, productType = "food" }: Props) {
  const meta = CATEGORY_META[category];
  const pct = Math.max(0, Math.min(100, score));
  const frequency = getFrequencyGuide(pct, productType);
  const [fill, setFill] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setFill(pct));
    return () => cancelAnimationFrame(id);
  }, [pct]);

  return (
    <div className="rounded-[var(--radius-card)] border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
      <div className="flex items-baseline justify-between">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Health meter
        </span>
        <span
          className={cn("font-serif leading-none", meta.tone)}
          style={{ filter: "drop-shadow(var(--shadow-pop))" }}
        >
          <span className="text-5xl">{pct}</span>
          <span className="ml-1 text-2xl text-muted-foreground">/100</span>
        </span>
      </div>
      <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-muted/70 shadow-inner">
        <div
          className="h-full rounded-full"
          style={{
            width: `${fill}%`,
            background: "var(--gradient-meter)",
            transition: "width 900ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium",
            meta.chip,
          )}
        >
          {meta.label}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            How often?
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
              frequency.chipClass,
            )}
          >
            <span aria-hidden>{frequency.emoji}</span>
            <span>{frequency.label}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
