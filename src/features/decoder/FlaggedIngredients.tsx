import { AlertCircle } from "lucide-react";
import { CHECK_FOR_LABELS, type CheckFor } from "./schema";

type Props = { items: string[]; checkFor?: CheckFor };

export function FlaggedIngredients({ items, checkFor = "general" }: Props) {
  if (!items.length) return null;
  const label =
    checkFor !== "general"
      ? `Watch-outs for ${CHECK_FOR_LABELS[checkFor]}`
      : "Ingredients Worth Understanding";

  return (
    <div className="rounded-[var(--radius-card)] border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
      <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
      <ul className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <li
            key={item}
            className="inline-flex items-center gap-1.5 rounded-full border border-tint-caution-border bg-tint-caution-bg px-3 py-1 text-sm text-tint-caution-fg shadow-[var(--shadow-quiet)] transition-transform duration-200 motion-safe:hover:scale-[1.04]"
          >
            <AlertCircle className="h-3.5 w-3.5" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
