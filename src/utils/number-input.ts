/** Enteros escritos a mano: se guardan como texto para poder borrarlos y se convierten solo al validar. */
export const normalizeWholeInput = (raw: string): string => raw.replace(/^\s+/, "").replace(/^0+(?=\d)/, "");

export type WholeNumber = { value: number } | { error: "empty" | "negative" | "decimal" | "invalid" };

export function parseWholeNumber(raw: string): WholeNumber {
  const text = raw.trim();
  if (text === "") return { error: "empty" };
  if (text.startsWith("-")) return { error: "negative" };
  if (/[.,]/.test(text)) return { error: "decimal" };
  const value = Number(text);
  return /^\d+$/.test(text) && Number.isSafeInteger(value) ? { value } : { error: "invalid" };
}
