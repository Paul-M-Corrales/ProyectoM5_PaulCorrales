import { MAX_LINES, MAX_QUANTITY } from "../../utils/validation";
import type { CartAction, CartLine, CartState } from "./cart.types";

export const initialCartState: CartState = { owner: undefined, lines: [] };

const clamp = (quantity: number, stock: number) =>
  Math.max(0, Math.min(Math.trunc(quantity), stock, MAX_QUANTITY));

/** Descarta datos corruptos que vengan del navegador o de la base. */
export function sanitizeLines(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];
  const lines = new Map<string, number>();
  for (const line of value as Partial<CartLine>[]) {
    if (typeof line?.productId !== "string" || !Number.isInteger(line.quantity)) continue;
    const quantity = clamp(Number(line.quantity), MAX_QUANTITY);
    if (quantity > 0) lines.set(line.productId, quantity);
  }
  return [...lines].slice(0, MAX_LINES).map(([productId, quantity]) => ({ productId, quantity }));
}

export function mergeLines(saved: CartLine[], guest: CartLine[]): CartLine[] {
  const merged = new Map(saved.map((l) => [l.productId, l.quantity]));
  guest.forEach((l) => merged.set(l.productId, clamp((merged.get(l.productId) ?? 0) + l.quantity, MAX_QUANTITY)));
  return sanitizeLines([...merged].map(([productId, quantity]) => ({ productId, quantity })));
}

function upsert(lines: CartLine[], productId: string, quantity: number): CartLine[] {
  if (quantity <= 0) return lines.filter((l) => l.productId !== productId);
  if (lines.some((l) => l.productId === productId)) {
    return lines.map((l) => (l.productId === productId ? { productId, quantity } : l));
  }
  return lines.length >= MAX_LINES ? lines : [...lines, { productId, quantity }];
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "loaded":
      return { owner: action.owner, lines: action.lines };
    case "add": {
      const current = state.lines.find((l) => l.productId === action.productId)?.quantity ?? 0;
      const quantity = clamp(current + action.quantity, action.stock);
      return { ...state, lines: upsert(state.lines, action.productId, quantity) };
    }
    case "setQuantity":
      return { ...state, lines: upsert(state.lines, action.productId, clamp(action.quantity, action.stock)) };
    case "remove":
      return { ...state, lines: upsert(state.lines, action.productId, 0) };
    case "clear":
      return { ...state, lines: [] };
  }
}
