import type { CartLine } from "../../contexts/cart/cart.types";
import type { Order } from "../../types/order.types";
import type { Product } from "../../types/product.types";
import type { UserProfile } from "../../types/user.types";

/** Estado en memoria que reemplaza a Firebase en los tests. */
export const backend = {
  user: null as UserProfile | null,
  products: [] as Product[],
  orders: [] as Order[],
  carts: new Map<string, CartLine[]>(),
  favorites: new Set<string>(),
  listeners: new Set<() => void>(),

  reset() {
    this.user = null;
    this.products = [];
    this.orders = [];
    this.carts.clear();
    this.favorites.clear();
    this.listeners.clear();
    globalThis.localStorage?.clear();
  },
  watch(listener: () => void) {
    this.listeners.add(listener);
    queueMicrotask(listener);
    return () => void this.listeners.delete(listener);
  },
  emit() {
    this.listeners.forEach((listener) => listener());
  },
};
