import { useEffect, useReducer, useState } from "react";
import * as cartService from "../../services/cart.service";
import { errorMessage } from "../../utils/errors";
import { useAuth } from "../auth/useAuth";
import { cartReducer, initialCartState, mergeLines } from "./cartReducer";

/** Carga el carrito del dueño actual, fusiona el de invitado y guarda los cambios. */
export function useCartPersistence() {
  const { user, loading } = useAuth();
  const owner = loading ? undefined : (user?.uid ?? null);
  const [state, dispatch] = useReducer(cartReducer, initialCartState);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (owner === null) dispatch({ type: "loaded", owner, lines: cartService.readGuestCart() });
    if (!owner) return undefined;
    cartService
      .readUserCart(owner)
      .then((saved) => {
        if (!active) return;
        dispatch({ type: "loaded", owner, lines: mergeLines(saved, cartService.readGuestCart()) });
        cartService.clearGuestCart();
      })
      .catch((caught: unknown) => active && setError(errorMessage(caught)));
    return () => {
      active = false;
    };
  }, [owner]);

  const ready = owner !== undefined && state.owner === owner;

  useEffect(() => {
    if (!ready) return;
    if (!state.owner) return cartService.writeGuestCart(state.lines);
    cartService.writeUserCart(state.owner, state.lines).catch((c: unknown) => setError(errorMessage(c)));
  }, [ready, state]);

  return { lines: ready ? state.lines : [], ready, error, dispatch };
}
