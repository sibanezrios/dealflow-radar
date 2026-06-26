const cache = new Map<string, string>();

export async function translateText(text: string, target: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return text;

  const key = `${target}|${trimmed}`;
  const cached = cache.get(key);
  if (cached) return cached;

  try {
    const url =
      "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=" +
      encodeURIComponent(target) +
      "&dt=t&q=" +
      encodeURIComponent(trimmed.slice(0, 1800));
    const response = await fetch(url);
    if (!response.ok) return text;
    const data = await response.json();
    const segments: string = (data?.[0] ?? [])
      .map((segment: unknown[]) => (segment?.[0] as string) ?? "")
      .join("");
    const result = segments || text;
    cache.set(key, result);
    return result;
  } catch {
    return text;
  }
}
