import "dotenv/config";
import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";
import { demoAnalysis, demoArticle } from "./demo-data.js";

const app = express();
const port = Number(process.env.PORT || 8000);
const mode = (process.env.DATA_MODE || "demo").toLowerCase();
const frontend = process.env.FRONTEND_URL || "http://localhost:3000";
app.use(cors({ origin: frontend }));
app.use(express.json({ limit: "100kb" }));

function requireText(value, field) {
  if (typeof value !== "string" || value.trim().length < 2) {
    const error = new Error(`${field} is required`);
    error.status = 422;
    throw error;
  }
  return value.trim();
}

async function generateWithGemini(headline, text) {
  if (!process.env.GEMINI_API_KEY) return null;
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const prompt = `Analyze this financial news for education only. Return JSON only. Separate verified facts, AI interpretations, scenarios, risks, uncertainties. Never claim predictions are guaranteed. Article headline: ${headline}. Article text: ${text}.`;
  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
    contents: prompt,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text);
}

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", mode, gemini_configured: Boolean(process.env.GEMINI_API_KEY), timestamp: new Date().toISOString() });
});

app.get("/api/news", (_request, response) => {
  response.json({ mode, data_origin: "demo", provider: "Curated Federal Reserve release", items: [demoArticle] });
});

app.post("/api/analyze", async (request, response, next) => {
  try {
    const headline = requireText(request.body?.headline, "headline");
    const text = requireText(request.body?.text, "text");
    if (mode === "live") {
      const generated = await generateWithGemini(headline, text);
      if (!generated) throw Object.assign(new Error("Live mode requires GEMINI_API_KEY"), { status: 503 });
      return response.json({ mode, data_origin: "live", provider: "Gemini", analysis: generated });
    }
    const generated = await generateWithGemini(headline, text);
    response.json({ mode: "demo", data_origin: "demo", provider: "Curated demo + optional Gemini", analysis: generated || demoAnalysis });
  } catch (error) {
    next(error);
  }
});

app.post("/api/chat", async (request, response, next) => {
  try {
    const question = requireText(request.body?.question, "question");
    const analysis = request.body?.analysis;
    if (!analysis) throw Object.assign(new Error("Current analysis context is required"), { status: 422 });
    const context = JSON.stringify({ headline: analysis.headline, summary: analysis.summary, key_facts: analysis.key_facts, interpretations: analysis.interpretations, scenarios: analysis.scenarios, risks: analysis.risks, uncertainties: analysis.uncertainties, sources: analysis.sources });
    if (process.env.GEMINI_API_KEY) {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const result = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
        contents: `Answer only from this context. Cite source IDs when available. Distinguish facts, interpretations, scenarios, and uncertainty. Never guarantee a prediction. Context: ${context}. Question: ${question}`
      });
      return response.json({ answer: result.text, source_ids: analysis.sources.map((source) => source.source_id) });
    }
    const lower = question.toLowerCase();
    let answer = "The current analysis shows that the Federal Reserve maintained the federal funds rate target range. This is a verified fact from the official release. The possible effect on technology stocks is an interpretation: lower or stable rates can affect discount rates and valuations, but the relationship is not guaranteed and market expectations may already be reflected.";
    if (lower.includes("risk") || lower.includes("uncertain")) {
      answer = "The main uncertainties are whether future data will change the policy path, whether market expectations already reflect the decision, and whether other economic shocks will dominate. These are uncertainties, not guaranteed outcomes.";
    }
    response.json({ answer, source_ids: ["source_001"] });
  } catch (error) {
    next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(error.status || 500).json({ error: { code: error.status === 422 ? "VALIDATION_ERROR" : "INTERNAL_ERROR", message: error.message || "Unexpected error", retryable: error.status !== 422 } });
});

app.listen(port, () => console.log(`AlphaLens API listening on http://localhost:${port} · mode=${mode}`));
