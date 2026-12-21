import { act, renderHook, waitFor } from "@testing-library/react";
import { makeProduct, customer } from "../../test/fixtures";
import { backend } from "../../test/mocks/backend";
import { renderHookWithProviders } from "../../test/renderWithProviders";
import { useCart } from "./useCart";

const product = makeProduct();

describe("useCart", () => {
  it("calcula cantidades y totales y persiste al invitado", async () => {
    const { result } = renderHookWithProviders(() => useCart(), { state: { products: [product] } });
    await waitFor(() => expect(result.current.ready).toBe(true));
    act(() => result.current.add(product, 2));
    await waitFor(() => expect(result.current.total).toBe(178000));
    expect(result.current.count).toBe(2);
    expect(result.current.canCheckout).toBe(true);
    expect(localStorage.getItem("tercer-mando:cart")).toContain("p1");
    act(() => result.current.remove("p1"));
    expect(result.current.lines).toEqual([]);
  });

  it("recupera el carrito del usuario y marca falta de stock", async () => {
    backend.carts.set("u1", [{ productId: "p1", quantity: 6 }]);
    const { result } = renderHookWithProviders(() => useCart(), { state: { user: customer, products: [product] } });
    await waitFor(() => expect(result.current.lines[0]?.problem).toBe("Solo quedan 4."));
    expect(result.current.canCheckout).toBe(false);
    act(() => result.current.setQuantity("p1", 3));
    await waitFor(() => expect(backend.carts.get("u1")).toEqual([{ productId: "p1", quantity: 3 }]));
    act(() => result.current.clear());
    expect(result.current.count).toBe(0);
  });

  it("exige el provider", () => {
    expect(() => renderHook(() => useCart())).toThrow("CartProvider");
  });
});
