import type { ProductType } from "./schema";

export type SampleChip = {
  id: string;
  emoji: string;
  label: string;
  productType: ProductType;
  text: string;
};

export const SAMPLE_CHIPS: ReadonlyArray<SampleChip> = [
  {
    id: "biscuit",
    emoji: "🍪",
    label: "Packaged Biscuit",
    productType: "food",
    text: `Refined wheat flour (maida), sugar, edible vegetable oil (palm), invert sugar syrup, milk solids, cocoa solids (4%), raising agents (INS 500(ii), INS 503(ii)), emulsifiers (INS 322 (soy), INS 471), iodised salt, nature-identical and artificial flavouring substances (vanilla, chocolate), preservative (INS 202), colour (INS 150d).`,
  },
  {
    id: "sunscreen",
    emoji: "🧴",
    label: "Sunscreen",
    productType: "skincare",
    text: `Aqua, Ethylhexyl Methoxycinnamate, Octocrylene, Butyl Methoxydibenzoylmethane, Glycerin, Niacinamide, C12-15 Alkyl Benzoate, Dimethicone, Zinc Oxide, Cetearyl Alcohol, Glyceryl Stearate, PEG-100 Stearate, Phenoxyethanol, Ethylhexylglycerin, Tocopheryl Acetate, Xanthan Gum, Disodium EDTA, Parfum (Fragrance), Limonene, Linalool.`,
  },
  {
    id: "cough-syrup",
    emoji: "💊",
    label: "Cough Syrup",
    productType: "medicine",
    text: `Each 5 ml contains: Dextromethorphan Hydrobromide IP 10 mg, Chlorpheniramine Maleate IP 2 mg, Phenylephrine Hydrochloride IP 5 mg. Excipients: Sucrose, Sorbitol Solution (70%), Propylene Glycol, Glycerin, Citric Acid Monohydrate, Sodium Citrate, Sodium Benzoate, Menthol, Artificial Cherry Flavour, Colour: Ponceau 4R (INS 124), Purified Water.`,
  },
];

export const EXAMPLE_INGREDIENTS = SAMPLE_CHIPS[0].text;
