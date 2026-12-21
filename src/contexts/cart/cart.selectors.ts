import type { Product } from "../../types/product.types";
import type { CartLine, DetailedLine } from "./cart.types";

function problemFor(line: CartLine, product: Product | null | undefined): string | null {
  if (product === undefined) return null;
  if (product === null || !product.active) return "Ya no está disponible.";
  if (product.stock === 0) return "Se quedó sin stock.";
  if (line.quantity > product.stock) return `Solo quedan ${product.stock}.`;
  return null;
}

export function detailLines(lines: CartLine[], products: Record<string, Product | null>): DetailedLine[] {
  return lines.map((line) => {
    const product = products[line.productId];
    return { ...line, product, problem: problemFor(line, product) };
  });
}

export const cartTotal = (lines: DetailedLine[]) =>
  lines.reduce((sum, l) => sum + (l.product ? l.product.price * l.quantity : 0), 0);

export const cartCount = (lines: CartLine[]) => lines.reduce((sum, l) => sum + l.quantity, 0);

export const isPurchasable = (lines: DetailedLine[]) =>
  lines.length > 0 && lines.every((l) => l.product && !l.problem);
