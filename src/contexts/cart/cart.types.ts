import type { Product } from "../../types/product.types";

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface CartState {
  /** uid dueño de las líneas, null = invitado, undefined = todavía sin cargar. */
  owner: string | null | undefined;
  lines: CartLine[];
}

export type CartAction =
  | { type: "loaded"; owner: string | null; lines: CartLine[] }
  | { type: "add"; productId: string; quantity: number; stock: number }
  | { type: "setQuantity"; productId: string; quantity: number; stock: number }
  | { type: "remove"; productId: string }
  | { type: "clear" };

export interface DetailedLine extends CartLine {
  product: Product | null | undefined;
  /** Motivo por el que la línea no se puede comprar. */
  problem: string | null;
}

export interface CartContextValue {
  ready: boolean;
  lines: DetailedLine[];
  count: number;
  total: number;
  canCheckout: boolean;
  error: string | null;
  add: (product: Product, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}
