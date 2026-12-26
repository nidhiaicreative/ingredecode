import { IngredientCard } from "./IngredientCard";
import type { DecodeResult } from "./schema";
import { resolveIngredientSuitability } from "./suitability";

type Props = {
  items: DecodeResult["ingredients"];
  flaggedIngredients?: string[];
};

export function IngredientList({ items, flaggedIngredients = [] }: Props) {
  return (
    <div>
      <div className="mb-4 flex items-baseline justify-between">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Ingredients &middot; {items.length}
        </span>
      </div>
      <div className="grid gap-4 sm:gap-5 sm:grid-cols-2">
        {items.map((item, i) => (
          <IngredientCard
            key={`${item.name}-${i}`}
            {...item}
            suitability={resolveIngredientSuitability(item, flaggedIngredients)}
          />
        ))}
      </div>
    </div>
  );
}
