import { Hero } from "./Hero";
import { InputCard } from "./InputCard";
import { ResultsRegion } from "./ResultsRegion";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { SAMPLE_CHIPS } from "./example";
import { useDecoder } from "./useDecoder";

export function DecoderPage() {
  const {
    input,
    setInput,
    image,
    setImage,
    toggles,
    setToggles,
    state,
    submit,
    retry,
  } = useDecoder();

  const handleExample = () => {
    const sample = SAMPLE_CHIPS[0];
    setImage(null);
    setInput(sample.text);
    setToggles({ ...toggles, productType: sample.productType });
  };

  return (
    <div className="min-h-dvh bg-background">
      <SiteHeader />
      <main>
        <Hero />
        <section className="mx-auto w-full max-w-3xl px-6">
          <InputCard
            input={input}
            onInput={setInput}
            image={image}
            onImage={setImage}
            toggles={toggles}
            onToggles={setToggles}
            onSubmit={submit}
            isLoading={state.kind === "loading"}
          />
          <ResultsRegion state={state} onExample={handleExample} onRetry={retry} />
        </section>
        <SiteFooter />
      </main>
    </div>
  );
}
