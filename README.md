# IngreDecode (v0.2)

AI-powered ingredient and label decoder that translates complex food, skincare, and medicine ingredients into calm, evidence-based explanations for Indian consumers.

## What's new in v0.2
- **Photo / Screenshot Upload** — Take a photo on mobile (`capture="environment"`), upload a screenshot, drag & drop, or paste an image directly into the input card. Large photos are resized client-side before sending as base64 to Gemini Vision.
- **1-Click Sample Chips** — Instant presets above the input box for **🍪 Packaged Biscuit**, **🧴 Sunscreen**, and **💊 Cough Syrup** (auto-switching the Product type toggle).
- **"Check for:" Context Pills** — Tailor the summary, watch-outs, and **"If I were buying this…"** line for **General**, **Kids / Mom**, **Diabetic / Low Sugar**, or **Weight Loss**.
- **Share on WhatsApp + Copy Summary** — Clean, formatted summary sharing and one-click clipboard copy at the bottom of the results.
- **Gemini Vision API Backend** — Replaced the Mesh API call with a clean, configurable server-side Gemini endpoint (`src/lib/gemini.server.ts`) supporting both text and image scans.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
   *(or `bun install` if you use Bun)*

2. Create a `.env` file from `.env.example` and add your Gemini API key:
   ```bash
   GEMINI_API_KEY=your_gemini_api_key_here
   # Optional overrides:
   GEMINI_MODEL=gemini-3.5-flash-lite
   GEMINI_API_BASE_URL=https://generativelanguage.googleapis.com/v1beta
   ```
   > **Note:** On local Node (`vite dev`), make sure `GEMINI_API_KEY` is loaded into the server process environment (for example via `node --env-file=.env`, your shell environment, or `.dev.vars` when running with Wrangler/Cloudflare).

3. Run the app:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```
