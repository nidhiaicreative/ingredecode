import type { CheckFor, DecodeInput } from "./schema";

const SCHEMA_HINT = `{
  "overall_summary": string,
  "buying_recommendation": string (one crisp sentence starting directly with advice, tailored to BOTH product_type and the "Check for" audience),
  "extracted_text": string (if an image was provided, the exact ingredient text transcribed from the label; otherwise empty string ""),
  "health_meter": { "score": number (0-100), "category": "safe"|"moderate"|"caution"|"avoid" },
  "flagged_ingredients": string[] (watch-outs prioritized for the selected "Check for" audience),
  "ingredients": [
    { "name": string, "common_name": string, "purpose": string, "safety_note": string, "evidence_level": "strong"|"moderate"|"limited"|"unclear", "suitability": "safe"|"moderate"|"limit", "kitchen_familiarity": "common_kitchen"|"processed" }
  ],
  "plain_language_explanation": string,
  "mode_used": { "language": "en"|"hinglish", "explanation_style": "simple"|"detailed", "product_type": "food"|"skincare"|"medicine", "check_for": "general"|"kids_mom"|"diabetic_low_sugar"|"weight_loss" }
}`;

const CHECK_FOR_GUIDANCE: Record<CheckFor, string> = {
  general:
    "Audience lens: General healthy adult consumer. Give a balanced everyday evaluation.",
  kids_mom:
    "Audience lens: Kids / Mom (buying for children, toddlers, or pregnant/nursing mothers). Explicitly evaluate suitability for kids and mothers in overall_summary, buying_recommendation, and flagged_ingredients. Flag added sugars, artificial food dyes (e.g., Ponceau 4R, Tartrazine, E150d), caffeine, preservatives, high sodium, sedating/combination cold-medicine actives (check age limits!), strong fragrances, essential oils, or harsh UV filters/retinoids/salicylates as relevant to the product type.",
  diabetic_low_sugar:
    "Audience lens: Diabetic / Low Sugar. Explicitly evaluate glycemic impact and hidden sugars in overall_summary, buying_recommendation, and flagged_ingredients. Call out sucrose, invert syrup, liquid glucose, maltodextrin, dextrose, honey, jaggery, fructose, refined flour (maida), sorbitol/sugar alcohols, or sweetened syrup bases in medicines. For skincare, note if the lens matters little (e.g., topical product) while still checking for barrier/healing friendliness if relevant.",
  weight_loss:
    "Audience lens: Weight Loss / Calorie-conscious. Explicitly evaluate energy density, satiety, and empty calories in overall_summary, buying_recommendation, and flagged_ingredients. Flag refined flour (maida), palm oil/saturated fats, added sugars/syrups, starches, and ultra-processed palatability additives that encourage overeating. For non-food products (skincare/medicine), briefly note that calories aren't a concern and keep the focus on practical usage guidance.",
};

export function buildSystemPrompt(): string {
  return [
    "You are IngreDecode, a scientifically accurate ingredient-label decoder built by a molecular biologist.",
    "Your audience is everyday Indian consumers, especially parents. Your voice is calm, factual, and non-alarmist.",
    "Explain what each ingredient does, not just whether it is 'good' or 'bad'. Use current regulatory evidence (FSSAI, WHO, FDA, EFSA) where relevant.",
    "If an image is attached, carefully read and transcribe the ingredient list visible in the photo or screenshot into extracted_text, then decode every legible ingredient from it. If both image and pasted text are provided, combine/cross-check them cleanly.",
    "If the image is unreadable, blurry, or does not contain an ingredient list, explain that honestly in overall_summary, leave ingredients empty or only list legible ones, and set health_meter.category to 'moderate' with score 50.",
    "Never invent ingredients that are not in the input or image. If an ingredient is unrecognized or partially cut off, say so honestly with evidence_level 'unclear'.",
    "For each ingredient, set suitability based on practical risk/caution for the SELECTED 'Check for' audience and product_type (NOT scientific evidence strength!): use 'limit' for ingredients flagged in flagged_ingredients or high-risk for the goal (e.g., maida, sugar, invert sugar, high-GI syrups for Diabetic/Low Sugar; artificial dyes, high sugar, or age-restricted/sedating actives for Kids/Mom; refined flour, added sugars, palm oil for Weight Loss), use 'moderate' for processed ingredients or items best consumed/used in moderation (e.g., fractionated fat, palmolein, starches, flavourings, fragrance/essential oils), and use 'safe' for generally neutral or safe ingredients (e.g., cocoa solids, leavening agents, iodised salt, water, standard safe emulsifiers, glycerin, niacinamide).",
    "For each ingredient, set kitchen_familiarity to 'common_kitchen' if it would be recognized in a traditional Indian kitchen (e.g. sugar, salt, atta, ghee, haldi, jeera, milk, water, besan) and 'processed' for additives, E-numbers, INS codes, emulsifiers, preservatives, synthetic actives, or unfamiliar chemical names.",
    "Always tailor overall_summary, flagged_ingredients (watch-outs), and the one-sentence buying_recommendation ('If I were buying this...') specifically to the selected 'Check for' audience context as well as product_type.",
    "Never induce fear. Prefer clarity over drama.",
    "You must respond with ONLY a valid JSON object. No prose, no code fences, no commentary.",
  ].join(" ");
}

export function buildUserPrompt({ input, image, toggles }: DecodeInput): string {
  const checkFor: CheckFor = toggles.checkFor ?? "general";

  const languageInstruction =
    toggles.language === "hinglish"
      ? "Write all text fields in natural Hinglish (Roman-script Hindi mixed with English), as a friendly Indian would speak."
      : "Write all text fields in clear, plain English.";

  const styleInstruction =
    toggles.style === "simple"
      ? "Keep explanations short and beginner-friendly. Avoid jargon."
      : "Provide detailed, chemistry-aware explanations for readers who want depth.";

  const inputSection = image
    ? input.trim().length > 0
      ? `An ingredient label image is attached alongside the following pasted text/notes:\n${input.trim()}\n\nRead the image carefully and cross-check it with the text above.`
      : "Read the ingredient list directly from the attached product label photo or screenshot. Transcribe the legible ingredients into \"extracted_text\" and decode each one."
    : `Ingredient list to decode:\n${input.trim()}`;

  return [
    `Product type: ${toggles.productType}.`,
    CHECK_FOR_GUIDANCE[checkFor],
    languageInstruction,
    styleInstruction,
    "",
    inputSection,
    "",
    "Return a single JSON object matching this exact shape (do not add or omit keys):",
    SCHEMA_HINT,
    "",
    `Set "mode_used" to: { "language": "${toggles.language}", "explanation_style": "${toggles.style}", "product_type": "${toggles.productType}", "check_for": "${checkFor}" }.`,
    "Return ONLY the JSON. No markdown, no prose, no code fences.",
  ].join("\n");
}
