import { GrandmaTest } from "./GrandmaTest";
import { OverallSummary } from "./OverallSummary";
import { HealthMeter } from "./HealthMeter";
import { FlaggedIngredients } from "./FlaggedIngredients";
import { IngredientList } from "./IngredientList";
import { PlainLanguageExplanation } from "./PlainLanguageExplanation";
import { ShareActions } from "./ShareActions";
import type { DecodeResult } from "./schema";

type Props = { data: DecodeResult };

function Reveal({
  delay,
  children,
}: {
  delay: number;
  children: React.ReactNode;
}) {
  return (
    <div
      className="motion-safe:animate-fade-in"
      style={{ animationDelay: `${delay}ms`, animationFillMode: "both" }}
    >
      {children}
    </div>
  );
}

export function ResultsView({ data }: Props) {
  const productType = data.mode_used.product_type;
  const checkFor = data.mode_used.check_for ?? "general";
  const isFood = productType === "food";

  return (
    <div className="space-y-6 sm:space-y-8">
      <Reveal delay={0}>
        <OverallSummary
          summary={data.overall_summary}
          recommendation={data.buying_recommendation}
          checkFor={checkFor}
        />
      </Reveal>
      <Reveal delay={80}>
        <HealthMeter
          score={data.health_meter.score}
          category={data.health_meter.category}
          productType={productType}
        />
      </Reveal>
      {isFood ? (
        <Reveal delay={120}>
          <GrandmaTest items={data.ingredients} />
        </Reveal>
      ) : null}
      <Reveal delay={160}>
        <FlaggedIngredients items={data.flagged_ingredients} checkFor={checkFor} />
      </Reveal>
      <Reveal delay={240}>
        <IngredientList
          items={data.ingredients}
          flaggedIngredients={data.flagged_ingredients}
        />
      </Reveal>
      <Reveal delay={320}>
        <PlainLanguageExplanation
          text={data.plain_language_explanation}
          productType={productType}
        />
      </Reveal>
      {data.extracted_text ? (
        <Reveal delay={360}>
          <details className="rounded-[var(--radius-card)] border border-border bg-secondary/40 px-5 py-4 text-sm text-muted-foreground">
            <summary className="cursor-pointer font-medium text-foreground">
              Text read from your photo
            </summary>
            <p className="mt-2.5 whitespace-pre-line leading-relaxed">
              {data.extracted_text}
            </p>
          </details>
        </Reveal>
      ) : null}
      <Reveal delay={400}>
        <ShareActions data={data} />
      </Reveal>
    </div>
  );
}
