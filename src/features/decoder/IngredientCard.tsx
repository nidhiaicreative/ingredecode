import { cn } from "@/lib/utils";
import type { EvidenceLevel, IngredientSuitability } from "./schema";

type Props = {
  name: string;
  common_name: string;
  purpose: string;
  safety_note: string;
  evidence_level: EvidenceLevel;
  suitability: IngredientSuitability;
};

const SUITABILITY_STYLE: Record<
  IngredientSuitability,
  { card: string; badge: string; label: string }
> = {
  safe: {
    card: "bg-tint-safe-bg border-tint-safe-border",
    badge: "bg-tint-safe-bg text-tint-safe-fg border-tint-safe-border",
    label: "SAFE / OK",
  },
  moderate: {
    card: "bg-[#fef9e7] border-[#ead788]",
    badge: "bg-[#fdf3c7] text-[#7a5d00] border-[#e4cb6a]",
    label: "MODERATE",
  },
  limit: {
    card: "bg-tint-avoid-bg border-tint-avoid-border",
    badge: "bg-tint-avoid-bg text-tint-avoid-fg border-tint-avoid-border",
    label: "LIMIT / AVOID",
  },
};

const EVIDENCE_LABEL: Record<EvidenceLevel, string> = {
  strong: "Strong",
  moderate: "Moderate",
  limited: "Limited",
  unclear: "Unclear",
};

export function IngredientCard({
  name,
  common_name,
  purpose,
  safety_note,
  evidence_level,
  suitability,
}: Props) {
  const style = SUITABILITY_STYLE[suitability];
  return (
    <article
      className={cn(
        "group border p-5 rounded-[var(--radius-card)] shadow-[var(--shadow-soft)] transition-all duration-300 hover:shadow-[var(--shadow-lifted)] motion-safe:hover:-translate-y-0.5",
        style.card,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-xl text-foreground">{name}</h3>
          {common_name && common_name.toLowerCase() !== name.toLowerCase() ? (
            <p className="mt-0.5 text-sm text-muted-foreground">{common_name}</p>
          ) : null}
        </div>
        <span
          className={cn(
            "shrink-0 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider",
            style.badge,
          )}
        >
          {style.label}
        </span>
      </div>
      <dl className="mt-4 space-y-3 text-sm">
        <div>
          <dt className="text-xs uppercase tracking-wider text-muted-foreground">
            Why added?
          </dt>
          <dd className="mt-0.5 leading-relaxed text-foreground">{purpose}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-muted-foreground">
            Safety note
          </dt>
          <dd className="mt-0.5 leading-relaxed text-foreground">{safety_note}</dd>
        </div>
      </dl>
      <p className="mt-4 border-t border-black/5 pt-2.5 text-[11px] text-muted-foreground">
        Evidence: {EVIDENCE_LABEL[evidence_level]}
      </p>
    </article>
  );
}
