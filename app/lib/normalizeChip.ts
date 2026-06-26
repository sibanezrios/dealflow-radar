import type { Lang } from "./i18n";

type ChipMap = Record<Lang, string>;

// Known signal patterns → friendly display text per language.
// These bypass Google Translate entirely.
const SIGNAL_MAP: Array<{ pattern: RegExp; labels: ChipMap }> = [
  {
    pattern: /^co-?founded?\s+team$/i,
    labels: { en: "Co-founders", es: "Co-fundadores", de: "Co-Gründer" },
  },
  {
    pattern: /^pedigree:\s*(.+)/i,
    labels: { en: "Ex $1", es: "Ex $1", de: "Ex $1" },
  },
  {
    pattern: /^focus\s+sector:\s*(.+)/i,
    labels: { en: "$1", es: "$1", de: "$1" },
  },
  {
    pattern: /^actively\s+hiring$/i,
    labels: { en: "Hiring", es: "Contratando", de: "Stellt ein" },
  },
  {
    pattern: /^ai\/data-?core$/i,
    labels: { en: "AI-driven", es: "IA central", de: "KI-getrieben" },
  },
  {
    pattern: /^operating$/i,
    labels: { en: "Live", es: "En operación", de: "Aktiv" },
  },
  {
    pattern: /^team\s+scaling$/i,
    labels: { en: "Growing team", es: "Equipo en crecimiento", de: "Wachsendes Team" },
  },
  {
    pattern: /^warm\s+path\s+via\s+yc\s+network$/i,
    labels: { en: "YC network", es: "Red YC", de: "YC-Netzwerk" },
  },
];

const FLAG_MAP: Array<{ pattern: RegExp; labels: ChipMap }> = [
  {
    pattern: /^ai\/data\s+not\s+core/i,
    labels: { en: "Weak AI angle", es: "IA no es core", de: "Schwacher KI-Bezug" },
  },
  {
    pattern: /^verify\s+venture.?scale\s+market$/i,
    labels: { en: "Market scale unclear", es: "Escala de mercado incierta", de: "Marktgröße unklar" },
  },
  {
    pattern: /^solo\s+founder$/i,
    labels: { en: "Solo founder", es: "Fundador solo", de: "Solo-Gründer" },
  },
  {
    pattern: /^possible\s+ai\s+wrapper$/i,
    labels: { en: "AI wrapper risk", es: "Riesgo de wrapper IA", de: "KI-Wrapper-Risiko" },
  },
];

function applyMap(
  text: string,
  map: Array<{ pattern: RegExp; labels: ChipMap }>,
  lang: Lang,
): string | null {
  for (const entry of map) {
    const match = text.match(entry.pattern);
    if (match) {
      let label = entry.labels[lang] ?? entry.labels.en;
      // Replace $1 with the first capture group (proper noun — never translate)
      if (match[1]) label = label.replace("$1", match[1].trim());
      return label;
    }
  }
  return null;
}

// For long AI-generated sentences, extract the key phrase (first noun chunk, max 5 words).
function extractKeyPhrase(text: string): string {
  // Strip leading conjunctions/articles and take first 5 words
  const words = text.trim().replace(/^(the|a|an|with|for|in|of|by)\s+/i, "").split(/\s+/);
  if (words.length <= 5) return text;
  return words.slice(0, 5).join(" ") + "…";
}

export function normalizeSignal(text: string, lang: Lang): string {
  const mapped = applyMap(text, SIGNAL_MAP, lang);
  if (mapped) return mapped;
  // Long AI-generated signal: shorten to key phrase, then translate
  if (text.length > 40) return extractKeyPhrase(text);
  return text;
}

export function normalizeFlag(text: string, lang: Lang): string {
  const mapped = applyMap(text, FLAG_MAP, lang);
  if (mapped) return mapped;
  // Long AI-generated flag: shorten to key phrase, then translate
  if (text.length > 40) return extractKeyPhrase(text);
  return text;
}
