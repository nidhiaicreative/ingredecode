import { z } from "zod";

export const languageEnum = z.enum(["en", "hinglish"]);
export const styleEnum = z.enum(["simple", "detailed"]);
export const productTypeEnum = z.enum(["food", "skincare", "medicine"]);
export const checkForEnum = z.enum([
  "general",
  "kids_mom",
  "diabetic_low_sugar",
  "weight_loss",
]);
export const categoryEnum = z.enum(["safe", "moderate", "caution", "avoid"]);
export const evidenceEnum = z.enum(["strong", "moderate", "limited", "unclear"]);
export const suitabilityEnum = z.enum(["safe", "moderate", "limit"]);
export const kitchenFamiliarityEnum = z.enum(["common_kitchen", "processed"]);

export const allowedImageMimeEnum = z.enum([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

export const decodeResultSchema = z.object({
  overall_summary: z.string(),
  buying_recommendation: z.string().optional().default(""),
  extracted_text: z.string().optional().default(""),
  health_meter: z.object({
    score: z.number().min(0).max(100),
    category: categoryEnum,
  }),
  flagged_ingredients: z.array(z.string()),
  ingredients: z.array(
    z.object({
      name: z.string(),
      common_name: z.string(),
      purpose: z.string(),
      safety_note: z.string(),
      evidence_level: evidenceEnum,
      suitability: suitabilityEnum.optional(),
      kitchen_familiarity: kitchenFamiliarityEnum.optional().default("processed"),
    }),
  ),
  plain_language_explanation: z.string(),
  mode_used: z.object({
    language: languageEnum,
    explanation_style: styleEnum,
    product_type: productTypeEnum,
    check_for: checkForEnum.optional().default("general"),
  }),
});

export type DecodeResult = z.infer<typeof decodeResultSchema>;
export type Language = z.infer<typeof languageEnum>;
export type ExplanationStyle = z.infer<typeof styleEnum>;
export type ProductType = z.infer<typeof productTypeEnum>;
export type CheckFor = z.infer<typeof checkForEnum>;
export type HealthCategory = z.infer<typeof categoryEnum>;
export type EvidenceLevel = z.infer<typeof evidenceEnum>;
export type IngredientSuitability = z.infer<typeof suitabilityEnum>;
export type AllowedImageMime = z.infer<typeof allowedImageMimeEnum>;

export const CHECK_FOR_OPTIONS: ReadonlyArray<{ value: CheckFor; label: string }> = [
  { value: "general", label: "General" },
  { value: "kids_mom", label: "Kids / Mom" },
  { value: "diabetic_low_sugar", label: "Diabetic / Low Sugar" },
  { value: "weight_loss", label: "Weight Loss" },
];

export const CHECK_FOR_LABELS: Record<CheckFor, string> = {
  general: "General",
  kids_mom: "Kids / Mom",
  diabetic_low_sugar: "Diabetic / Low Sugar",
  weight_loss: "Weight Loss",
};

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  food: "Food",
  skincare: "Skincare",
  medicine: "Medicine",
};

export const imageInputSchema = z.object({
  data: z.string().min(10).max(8_000_000),
  mimeType: allowedImageMimeEnum,
  fileName: z.string().max(255).optional(),
});

export type ImageInput = z.infer<typeof imageInputSchema>;

export const decodeInputSchema = z
  .object({
    input: z.string().trim().max(4000).optional().default(""),
    image: imageInputSchema.optional(),
    toggles: z.object({
      language: languageEnum,
      style: styleEnum,
      productType: productTypeEnum,
      checkFor: checkForEnum.optional().default("general"),
    }),
  })
  .refine((val) => Boolean(val.image) || val.input.trim().length >= 3, {
    message: "Paste at least 3 characters or upload a photo of the label.",
  });

export type DecodeInput = z.infer<typeof decodeInputSchema>;
