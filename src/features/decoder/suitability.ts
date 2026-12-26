import type { DecodeResult, IngredientSuitability, ProductType } from "./schema";

type IngredientItem = DecodeResult["ingredients"][number];

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/**
 * Checks whether an ingredient matches one of the watch-out strings returned
 * in `flagged_ingredients` (case- and punctuation-insensitive).
 */
export function isFlaggedIngredient(
  item: Pick<IngredientItem, "name" | "common_name">,
  flaggedIngredients: ReadonlyArray<string>,
): boolean {
  const candidates = [normalize(item.name), normalize(item.common_name)].filter(
    (s) => s.length >= 2,
  );
  if (!candidates.length || !flaggedIngredients.length) return false;

  return flaggedIngredients.some((rawFlag) => {
    const flag = normalize(rawFlag);
    if (flag.length < 2) return false;
    return candidates.some((cand) => {
      if (cand === flag) return true;
      // Only use substring matching when the shorter string is reasonably specific.
      const shorter = cand.length <= flag.length ? cand : flag;
      const longer = cand.length <= flag.length ? flag : cand;
      return shorter.length >= 4 && longer.includes(shorter);
    });
  });
}

/**
 * Resolves the display suitability for an ingredient card.
 * Always elevates watch-out/flagged ingredients to "limit" so cards never
 * look reassuring green while listed in Watch-outs.
 */
export function resolveIngredientSuitability(
  item: Pick<
    IngredientItem,
    "name" | "common_name" | "suitability" | "kitchen_familiarity"
  >,
  flaggedIngredients: ReadonlyArray<string>,
): IngredientSuitability {
  if (isFlaggedIngredient(item, flaggedIngredients)) {
    return "limit";
  }
  if (item.suitability) {
    return item.suitability;
  }
  return item.kitchen_familiarity === "processed" ? "moderate" : "safe";
}

export type FrequencyGuide = {
  emoji: string;
  label: string;
  chipClass: string;
};

export function getFrequencyGuide(
  score: number,
  productType: ProductType,
): FrequencyGuide {
  const pct = Math.max(0, Math.min(100, Math.round(score)));

  if (pct >= 75) {
    const label =
      productType === "skincare"
        ? "Safe for daily use"
        : productType === "medicine"
          ? "Use as directed"
          : "Safe for regular use";
    return {
      emoji: "🟢",
      label,
      chipClass: "bg-tint-safe-bg text-tint-safe-fg border-tint-safe-border",
    };
  }

  if (pct >= 50) {
    const label =
      productType === "skincare"
        ? "Patch test / moderate use"
        : productType === "medicine"
          ? "Use as directed (short-term)"
          : "Best in moderation (weekly / occasional)";
    return {
      emoji: "🟡",
      label,
      chipClass:
        "bg-[#fef9e7] text-[#7a5d00] border-[#ead788]",
    };
  }

  if (pct >= 25) {
    const label =
      productType === "skincare"
        ? "Use cautiously / infrequent"
        : productType === "medicine"
          ? "Use with caution — check with doctor"
          : "Occasional treat only (rarely / monthly)";
    return {
      emoji: "🟠",
      label,
      chipClass:
        "bg-tint-caution-bg text-tint-caution-fg border-tint-caution-border",
    };
  }

  const label =
    productType === "medicine"
      ? "Consult a doctor before using"
      : "Best avoided for this goal";
  return {
    emoji: "🔴",
    label,
    chipClass: "bg-tint-avoid-bg text-tint-avoid-fg border-tint-avoid-border",
  };
}
