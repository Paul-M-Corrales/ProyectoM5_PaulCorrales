import { useMemo, type ReactNode } from "react";
import { useProductsById } from "../../hooks/useProductsById";
import { CartContext } from "./CartContext";
import { cartCount, cartTotal, detailLines, isPurchasable } from "./cart.selectors";
import type { CartContextValue } from "./cart.types";
import { useCartPersistence } from "./useCartPersistence";

export function CartProvider({ children }: { children: ReactNode }) {
  const { lines, ready, error, dispatch } = useCartPersistence();
  const products = useProductsById(lines.map((l) => l.productId));

  const value = useMemo<CartContextValue>(() => {
    const detailed = detailLines(lines, products);
    return {
      ready,
      error,
      lines: detailed,
      count: cartCount(lines),
      total: cartTotal(detailed),
      canCheckout: ready && isPurchasable(detailed),
      add: (product, quantity = 1) =>
        dispatch({ type: "add", productId: product.id, quantity, stock: product.stock }),
      setQuantity: (productId, quantity) =>
        dispatch({ type: "setQuantity", productId, quantity, stock: products[productId]?.stock ?? 0 }),
      remove: (productId) => dispatch({ type: "remove", productId }),
      clear: () => dispatch({ type: "clear" }),
    };
  }, [lines, products, ready, error, dispatch]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
