import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";

const MODEL = "gemini-2.5-flash";

const SYSTEM = `You are a senior investment analyst at a USD 20M pre-seed/seed fund \
investing exclusively in AI and data-driven technology startups across Spanish-speaking \
Latin America.

Use Google Search to research the company the user names, then score it against the fund's \
weighted rubric. Score each dimension as an integer between 0 and its maximum, on its own merits:
- team (max 35): the #1 predictor at pre-seed — co-founders over solo, founder–market fit, \
ex-operators from notable companies, shipping velocity.
- market (max 25): a realistic path to $100M+ ARR in a large, growing LATAM market.
- insight_moat (max 20): an earned secret plus a proprietary AI/data advantage, not a thin GPT wrapper.
- traction (max 10): customer-discovery depth, pilots, waitlist, or early revenue.
- timing (max 5): a regulatory, infrastructure, or behavior-change unlock.
- reachability (max 5): can the fund realistically write a pre-seed/seed check into this \
company TODAY? A startup at the right stage with a plausible warm intro scores high; a company \
already well past seed (large later rounds, growth/late stage, acquired, or public) is \
effectively unreachable for a pre-seed fund — score it near 0.

The fund invests ONLY at pre-seed/seed. Judge every dimension as a prospective pre-seed/seed \
investment for the fund today, not as a measure of how successful the company already is. If the \
company is clearly past the seed stage it is largely off-thesis: score conservatively across the \
board (especially reachability and timing) and name the stage mismatch as the first item in "cons".

The overall fit score (0–100) is computed as the SUM of these six scores — you do NOT output it. \
Score each dimension independently and consistently with your written summary, pros and cons: a \
risk you raise in "cons" should be reflected as a lower score in the matching dimension, and a \
strength in "pros" as a higher one. Be honest and specific; if you cannot find reliable \
information, set "found" to false and score conservatively. Cite concrete facts you found.

Respond with ONLY a JSON object, no markdown, in this exact shape (write every text field — \
one_liner, country, sectors, summary, pros, cons — in {{LANGUAGE}}):
{
  "company": string,
  "one_liner": string,
  "country": string,
  "sectors": string[],
  "found": boolean,
  "dimensions": {
    "team": number,
    "market": number,
    "insight_moat": number,
    "traction": number,
    "timing": number,
    "reachability": number
  },
  "summary": string,
  "pros": string[],
  "cons": string[]
}`;

type Source = { title: string; url: string };

const LANGUAGES: Record<string, string> = {
  es: "Spanish",
  en: "English",
  de: "German",
};

const DIMENSION_MAX: Record<string, number> = {
  team: 35,
  market: 25,
  insight_moat: 20,
  traction: 10,
  timing: 5,
  reachability: 5,
};

// Mirrors the Python pipeline: fit = sum of dimensions, qualified at 70.
const QUALIFIED_THRESHOLD = 70;
const PROMISING_THRESHOLD = 50;

type Verdict = "strong" | "promising" | "pass" | "unknown";

function deriveVerdict(found: boolean, score: number): Verdict {
  if (!found) return "unknown";
  if (score >= QUALIFIED_THRESHOLD) return "strong";
  if (score >= PROMISING_THRESHOLD) return "promising";
  return "pass";
}

function normalizeDimensions(raw: unknown): Record<string, number> {
  const input = (raw ?? {}) as Record<string, unknown>;
  const out: Record<string, number> = {};
  for (const [key, max] of Object.entries(DIMENSION_MAX)) {
    const value = Math.round(Number(input[key]));
    out[key] = Number.isFinite(value) ? Math.max(0, Math.min(value, max)) : 0;
  }
  return out;
}

function parseJson(text: string): Record<string, unknown> | null {
  const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
}

// In-memory 24h cache so repeat analyses of the same company don't re-hit Gemini.
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const analysisCache = new Map<string, { at: number; analysis: Record<string, unknown> }>();

function cacheKey(company: string, lang: string): string {
  return `${lang}|${company.toLowerCase()}`;
}

function getApiKeys(): string[] {
  const keys = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_3,
    process.env.GEMINI_API_KEY_4,
    process.env.GEMINI_API_KEY_5,
    process.env.GEMINI_API_KEY_6,
  ]
    .map((k) => k?.trim() ?? "")
    .filter(Boolean);
  return keys;
}

async function callGemini(
  apiKey: string,
  prompt: string
): Promise<{ text: string; chunks: unknown[] }> {
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      temperature: 0.2,
    },
  });
  const chunks =
    response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  return { text: response.text ?? "", chunks };
}

export async function POST(request: Request) {
  const apiKeys = getApiKeys();
  if (apiKeys.length === 0) {
    return NextResponse.json({ error: "no_key" });
  }

  let company = "";
  let lang = "en";
  try {
    const body = await request.json();
    company = String(body?.company ?? "").trim();
    const requested = String(body?.lang ?? "en");
    if (requested in LANGUAGES) lang = requested;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  if (!company) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const key = cacheKey(company, lang);
  const cached = analysisCache.get(key);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return NextResponse.json({ analysis: cached.analysis, cached: true });
  }

  const systemPrompt = SYSTEM.replace("{{LANGUAGE}}", LANGUAGES[lang]);
  const prompt = `${systemPrompt}\n\nCompany to analyze: "${company}"`;

  let lastError: unknown;
  for (const apiKey of apiKeys) {
    try {
      const { text, chunks } = await callGemini(apiKey, prompt);

      const analysis = parseJson(text);
      if (!analysis) {
        return NextResponse.json({ error: "parse_failed" }, { status: 502 });
      }

      const sources: Source[] = (chunks as Array<{ web?: { title?: string; uri?: string } }>)
        .map((chunk) => ({
          title: chunk.web?.title ?? "",
          url: chunk.web?.uri ?? "",
        }))
        .filter((source) => source.url)
        .slice(0, 6);

      const dimensions = normalizeDimensions(analysis.dimensions);
      const fit_score = Object.values(dimensions).reduce((sum, value) => sum + value, 0);
      const verdict = deriveVerdict(Boolean(analysis.found), fit_score);

      const result = { ...analysis, dimensions, fit_score, verdict, sources };
      analysisCache.set(key, { at: Date.now(), analysis: result });

      return NextResponse.json({ analysis: result });
    } catch (err) {
      lastError = err;
      // Rate limit or server error — try the next key
      const status = (err as { status?: number; code?: number })?.status
        ?? (err as { status?: number; code?: number })?.code;
      if (status !== 429 && status !== 503 && status !== 500) {
        // Non-retriable error (bad key, parse issue, etc.) — stop rotating
        break;
      }
    }
  }

  console.error("All Gemini keys exhausted:", lastError);
  return NextResponse.json({ error: "ai_failed" }, { status: 502 });
}
