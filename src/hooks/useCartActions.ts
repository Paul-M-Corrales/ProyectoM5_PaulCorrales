import { useCallback, useRef } from "react";
import { useCart } from "../contexts/cart/useCart";
import { useToast } from "../contexts/toast/useToast";
import type { Product } from "../types/product.types";
import { MAX_QUANTITY } from "../utils/validation";

/** Acciones del carrito con aviso al usuario. El éxito solo se anuncia si el producto realmente se agregó. */
export function useCartActions() {
  const { lines, add, remove } = useCart();
  const toast = useToast();
  // Cantidades vigentes aun entre dos toques seguidos, antes de que React vuelva a renderizar.
  const quantities = useRef(new Map<string, number>());
  quantities.current = new Map(lines.map((l) => [l.productId, l.quantity]));

  const addProduct = useCallback((product: Product, quantity = 1) => {
    const { id, name, stock } = product;
    const inCart = quantities.current.get(id) ?? 0;
    if (stock <= 0) return toast.error(`${name} está sin stock.`, "Sin stock");
    if (inCart >= Math.min(stock, MAX_QUANTITY)) {
      const reason = inCart >= stock
        ? `No hay stock suficiente de ${name}: ya tenés ${inCart} en el carrito.`
        : `Podés llevar hasta ${MAX_QUANTITY} unidades de ${name} por compra.`;
      return toast.error(reason, "No se pudo agregar");
    }
    add(product, quantity);
    quantities.current.set(id, Math.min(inCart + quantity, stock, MAX_QUANTITY));
    toast.success(`${name} se agregó al carrito.`, "Agregado al carrito");
  }, [add, toast]);

  const removeProduct = useCallback((productId: string, name: string) => {
    remove(productId);
    toast.success(`${name} se quitó del carrito.`, "Quitado del carrito");
  }, [remove, toast]);

  return { addProduct, removeProduct };
}
