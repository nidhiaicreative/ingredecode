import { CHECK_FOR_LABELS, type CheckFor } from "./schema";

type Props = {
  summary: string;
  recommendation?: string;
  checkFor?: CheckFor;
};

export function OverallSummary({ summary, recommendation, checkFor = "general" }: Props) {
  const showContextBadge = checkFor !== "general";

  return (
    <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
      <div className="absolute inset-x-0 top-0 h-0.5 bg-primary/40" aria-hidden />
      {showContextBadge ? (
        <div className="mb-4">
          <span className="inline-flex items-center rounded-full border border-primary/25 bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
            Checked for: {CHECK_FOR_LABELS[checkFor]}
          </span>
        </div>
      ) : null}
      {recommendation ? (
        <div className="mb-5">
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            If I were buying this…
          </span>
          <p className="mt-2 font-serif text-lg leading-snug text-foreground">
            {recommendation}
          </p>
        </div>
      ) : null}
      <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
        Summary
      </span>
      <p className="mt-3 font-serif text-2xl leading-snug text-foreground sm:text-[1.75rem]">
        {summary}
      </p>
    </div>
  );
}
