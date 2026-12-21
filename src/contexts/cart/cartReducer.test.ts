import { cartReducer, initialCartState, mergeLines, sanitizeLines } from "./cartReducer";
import type { CartState } from "./cart.types";

const state: CartState = { owner: null, lines: [{ productId: "p1", quantity: 2 }] };

describe("cartReducer", () => {
  it("carga las líneas de su dueño", () => {
    const next = cartReducer(initialCartState, { type: "loaded", owner: "u1", lines: state.lines });
    expect(next).toEqual({ owner: "u1", lines: state.lines });
  });

  it("acumula sin superar el stock ni el máximo", () => {
    const limited = cartReducer(state, { type: "add", productId: "p1", quantity: 5, stock: 3 });
    expect(limited.lines[0]?.quantity).toBe(3);
    const capped = cartReducer(state, { type: "add", productId: "p1", quantity: 50, stock: 99 });
    expect(capped.lines[0]?.quantity).toBe(10);
  });

  it("no agrega productos sin stock", () => {
    const next = cartReducer(state, { type: "add", productId: "p2", quantity: 1, stock: 0 });
    expect(next.lines).toHaveLength(1);
  });

  it("cambia cantidad y quita al llegar a cero", () => {
    expect(cartReducer(state, { type: "setQuantity", productId: "p1", quantity: 4, stock: 9 }).lines[0]?.quantity).toBe(4);
    expect(cartReducer(state, { type: "setQuantity", productId: "p1", quantity: -1, stock: 9 }).lines).toEqual([]);
  });

  it("quita y vacía sin mutar el estado anterior", () => {
    expect(cartReducer(state, { type: "remove", productId: "p1" }).lines).toEqual([]);
    expect(cartReducer(state, { type: "clear" }).lines).toEqual([]);
    expect(state.lines).toHaveLength(1);
  });

  it("descarta datos corruptos al recuperar", () => {
    const dirty = [{ productId: "a", quantity: 999 }, { productId: 4, quantity: 1 }, { productId: "b", quantity: -2 }, null];
    expect(sanitizeLines(dirty)).toEqual([{ productId: "a", quantity: 10 }]);
    expect(sanitizeLines("nada")).toEqual([]);
  });

  it("fusiona el carrito de invitado con el guardado", () => {
    expect(mergeLines(state.lines, [{ productId: "p1", quantity: 9 }, { productId: "p2", quantity: 1 }]))
      .toEqual([{ productId: "p1", quantity: 10 }, { productId: "p2", quantity: 1 }]);
  });
});
