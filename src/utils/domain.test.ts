import { makeOrder, makeProduct } from "../test/fixtures";
import { summarize } from "./analytics";
import { errorMessage } from "./errors";
import { canTransition, isOrderStatus, nextStatuses } from "./order-status";
import { productError, specsToText, textToSpecs, toInput } from "./product-form";
import { buildSearchTokens, matchesSearch, queryToken } from "./search";
import { imageError, parseOrderRequest } from "./validation";

const request = {
  idempotencyKey: "0123456789abcdef",
  items: [{ productId: "p1", quantity: 1 }],
  shipping: makeOrder().shipping,
};

describe("reglas de negocio", () => {
  it("permite solo las transiciones definidas", () => {
    expect(canTransition("pending", "processing")).toBe(true);
    expect(canTransition("pending", "completed")).toBe(false);
    expect(nextStatuses("completed")).toEqual([]);
    expect(isOrderStatus("paid")).toBe(false);
  });

  it("busca por cualquier palabra, sin acentos", () => {
    const tokens = buildSearchTokens("Ratón Óptico G502");
    expect(queryToken("g5 optico")).toBe("optico");
    expect(queryToken("a")).toBeNull();
    expect(matchesSearch(tokens, "raton g502")).toBe(true);
    expect(matchesSearch(tokens, "teclado")).toBe(false);
  });

  it.each([
    ["sin clave", { ...request, idempotencyKey: "x" }],
    ["vacío", { ...request, items: [] }],
    ["cantidad negativa", { ...request, items: [{ productId: "p1", quantity: -1 }] }],
    ["cantidad decimal", { ...request, items: [{ productId: "p1", quantity: 1.5 }] }],
    ["repetidos", { ...request, items: [...request.items, ...request.items] }],
    ["sin envío", { ...request, shipping: null }],
    ["no es objeto", "hola"],
  ])("rechaza un pedido %s", (_name, body) => {
    expect(parseOrderRequest(body)).toBeNull();
  });

  it("ignora importes enviados por el cliente", () => {
    const parsed = parseOrderRequest({ ...request, total: 1, items: [{ productId: "p1", quantity: 1, price: 1 }] });
    expect(parsed).toEqual(request);
  });

  it("valida imágenes", () => {
    expect(imageError("image/svg+xml", 100)).toMatch("JPG");
    expect(imageError("image/png", 3 * 1024 * 1024)).toMatch("2 MB");
    expect(imageError("image/webp", 1000)).toBeNull();
  });

  it("resume ventas sin contar canceladas", () => {
    const data = summarize([makeOrder(), makeOrder({ id: "o2", status: "cancelled" })], [makeProduct()]);
    expect(data).toMatchObject({ revenue: 89000, orderCount: 2, averageTicket: 89000 });
    expect(data.byStatus.cancelled).toBe(1);
    expect(data.topProducts).toEqual([{ name: "Teclado Boreal K75", units: 1 }]);
    expect(data.lowStock).toHaveLength(1);
    expect(summarize([], []).averageTicket).toBe(0);
  });

  it("valida el formulario de producto", () => {
    const input = toInput(makeProduct());
    expect(productError(input)).toBeNull();
    for (const patch of [{ name: "a" }, { brand: "" }, { description: "corta" }, { categoryId: "" }, { price: 0 }, { stock: -1 }, { imageUrl: "" }]) {
      expect(productError({ ...input, ...patch })).not.toBeNull();
    }
    expect(textToSpecs(specsToText({ Puerto: "USB: C" }) + "\nsin separador")).toEqual({ Puerto: "USB: C" });
  });

  it("traduce errores conocidos", () => {
    expect(errorMessage({ code: "auth/invalid-credential" })).toMatch("no coinciden");
    expect(errorMessage(new Error("x"))).toMatch("Probá de nuevo");
  });
});
