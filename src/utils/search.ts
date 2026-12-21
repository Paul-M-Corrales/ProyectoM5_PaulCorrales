export function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

export const words = (text: string): string[] => normalize(text).split(/[^a-z0-9]+/).filter(Boolean);

/** Prefijos (desde 2 letras) de cada palabra, para buscar con array-contains. */
export function buildSearchTokens(...texts: string[]): string[] {
  const tokens = new Set<string>();
  for (const word of texts.flatMap(words)) {
    for (let end = 2; end <= Math.min(word.length, 15); end += 1) tokens.add(word.slice(0, end));
  }
  return [...tokens];
}

/** La palabra más larga es la más selectiva: es la que se consulta en Firestore. */
export function queryToken(search: string): string | null {
  const [token] = words(search).filter((w) => w.length >= 2).sort((a, b) => b.length - a.length);
  return token ? token.slice(0, 15) : null;
}

export function matchesSearch(tokens: string[], search: string): boolean {
  return words(search).filter((w) => w.length >= 2).every((w) => tokens.includes(w.slice(0, 15)));
}
