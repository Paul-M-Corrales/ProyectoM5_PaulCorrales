import { act, waitFor } from "@testing-library/react";
import { notifyCatalogChanged } from "../../services/catalogSync";
import { makeProduct } from "../../test/fixtures";
import { productsService } from "../../test/mocks/services";
import { renderHookWithProviders } from "../../test/renderWithProviders";
import { CATALOG_MAX_AGE_MS } from "./CatalogProvider";
import { catalogReducer, initialCatalogState } from "./catalogReducer";
import { useCatalog } from "./useCatalog";

type Page = Awaited<ReturnType<typeof productsService.listProducts>>;
const page = (stock: number, id = "p1", hasMore = false): Page => ({ items: [makeProduct({ id, stock })], cursor: hasMore ? ({ id } as never) : null, hasMore });
const stockOf = (result: { current: ReturnType<typeof useCatalog> }) => result.current.items.map((p) => p.stock);

/** Lectura que se resuelve cuando el test lo decide: permite forzar respuestas fuera de orden. */
function deferred() {
  let resolve!: (value: Page) => void;
  const promise = new Promise<Page>((r) => { resolve = r; });
  return { promise, resolve };
}

async function mounted(first: Page = page(2)) {
  productsService.listProducts.mockReset();
  productsService.listProducts.mockResolvedValueOnce(first);
  const view = renderHookWithProviders(() => useCatalog());
  await waitFor(() => expect(view.result.current.status).toBe("ready"));
  return view;
}

describe("frescura del catálogo", () => {
  it("al día no lee: revalidar sin cambios no hace ninguna consulta", async () => {
    const { result } = await mounted();
    act(() => { result.current.revalidate(); result.current.revalidate(); });
    expect(productsService.listProducts).toHaveBeenCalledTimes(1);
    expect(result.current.stale).toBe(false);
  });

  it("un aviso de cambio marca el catálogo viejo y una sola relectura lo deja al día (sin pantalla de carga)", async () => {
    const { result } = await mounted();
    productsService.listProducts.mockResolvedValueOnce(page(1));
    act(() => notifyCatalogChanged());
    expect(result.current.stale).toBe(true);
    expect(stockOf(result)).toEqual([2]); // no hay datos optimistas: se sigue mostrando lo último leído
    act(() => { result.current.revalidate(); result.current.revalidate(); result.current.revalidate(); });
    expect(result.current.status).toBe("ready"); // la grilla no se vacía
    await waitFor(() => expect(stockOf(result)).toEqual([1]));
    expect(productsService.listProducts).toHaveBeenCalledTimes(2); // tres pedidos de revalidación, una sola lectura
    expect(result.current.stale).toBe(false);
    act(() => result.current.revalidate());
    expect(productsService.listProducts).toHaveBeenCalledTimes(2);
  });

  it("varios avisos juntos producen una sola relectura", async () => {
    const { result } = await mounted();
    productsService.listProducts.mockResolvedValue(page(1));
    act(() => { notifyCatalogChanged(); notifyCatalogChanged(); notifyCatalogChanged(); });
    act(() => result.current.revalidate());
    await waitFor(() => expect(stockOf(result)).toEqual([1]));
    expect(productsService.listProducts).toHaveBeenCalledTimes(2);
  });

  it("conserva filtros, orden y búsqueda y relee lo que ya estaba mostrado", async () => {
    const { result } = await mounted();
    productsService.listProducts.mockResolvedValueOnce(page(2, "m1", true));
    act(() => result.current.setFilters({ categoryId: "mouse", sort: "price-asc" }));
    await waitFor(() => expect(result.current.hasMore).toBe(true));
    productsService.listProducts.mockResolvedValueOnce(page(2, "m2", false));
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.items).toHaveLength(2));
    productsService.listProducts.mockResolvedValueOnce({ items: [makeProduct({ id: "m1", stock: 1 }), makeProduct({ id: "m2", stock: 2 })], cursor: null, hasMore: false });
    act(() => notifyCatalogChanged());
    act(() => result.current.revalidate());
    await waitFor(() => expect(stockOf(result)).toEqual([1, 2]));
    expect(result.current.filters).toMatchObject({ categoryId: "mouse", sort: "price-asc" });
    expect(productsService.listProducts).toHaveBeenLastCalledWith(expect.objectContaining({ categoryId: "mouse", sort: "price-asc" }), null, 24);
  });

  it("una respuesta vieja no pisa a una más reciente: la relectura lenta pierde frente a un cambio de filtros", async () => {
    const { result } = await mounted();
    const slow = deferred();
    productsService.listProducts.mockReturnValueOnce(slow.promise);
    act(() => notifyCatalogChanged());
    act(() => result.current.revalidate());
    productsService.listProducts.mockResolvedValueOnce(page(5, "m1"));
    act(() => result.current.setFilters({ categoryId: "mouse" }));
    await waitFor(() => expect(result.current.items.map((p) => p.id)).toEqual(["m1"]));
    await act(async () => slow.resolve(page(99, "p1"))); // llega tarde, con datos de la consulta anterior
    expect(result.current.items.map((p) => p.id)).toEqual(["m1"]);
    expect(stockOf(result)).toEqual([5]);
  });

  it("si el servidor cambia mientras una relectura está en vuelo, esa lectura no deja el catálogo «al día»", async () => {
    const { result } = await mounted();
    const first = deferred();
    productsService.listProducts.mockReturnValueOnce(first.promise);
    act(() => notifyCatalogChanged());
    act(() => result.current.revalidate());
    act(() => notifyCatalogChanged()); // otra compra se confirma mientras la lectura viaja
    productsService.listProducts.mockResolvedValueOnce(page(0));
    await act(async () => first.resolve(page(1))); // la lectura vieja termina: se muestra, pero sigue «viejo»
    expect(result.current.stale).toBe(true);
    act(() => result.current.revalidate());
    await waitFor(() => expect(stockOf(result)).toEqual([0]));
    expect(result.current.stale).toBe(false);
  });

  it("si la relectura falla conserva lo que se veía y no reintenta en bucle", async () => {
    const { result } = await mounted();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    productsService.listProducts.mockRejectedValueOnce(new Error("sin red"));
    act(() => notifyCatalogChanged());
    act(() => result.current.revalidate());
    await waitFor(() => expect(productsService.listProducts).toHaveBeenCalledTimes(2));
    await act(async () => undefined);
    expect(result.current.status).toBe("ready");
    expect(stockOf(result)).toEqual([2]);
    expect(productsService.listProducts).toHaveBeenCalledTimes(2);
    expect(result.current.stale).toBe(true); // se reintenta al volver a mostrar el catálogo
  });

  it("aunque nadie avise, se relee cuando los datos superan la edad máxima", async () => {
    const { result } = await mounted();
    const now = Date.now();
    productsService.listProducts.mockResolvedValueOnce(page(1));
    vi.spyOn(Date, "now").mockReturnValue(now + CATALOG_MAX_AGE_MS + 1);
    act(() => result.current.revalidate());
    await waitFor(() => expect(stockOf(result)).toEqual([1]));
  });

  it("el reducer solo deja «al día» a las lecturas desde el inicio y hechas después del último aviso", () => {
    const stale = catalogReducer(initialCatalogState, { type: "stale" });
    const loaded = { items: [], cursor: null, hasMore: false };
    expect(catalogReducer(stale, { type: "success", append: true, ...loaded }).stale).toBe(true);
    expect(catalogReducer(stale, { type: "success", append: false, upToDate: false, ...loaded }).stale).toBe(true);
    expect(catalogReducer(stale, { type: "success", append: false, ...loaded }).stale).toBe(false);
    expect(catalogReducer(stale, { type: "refreshed", upToDate: true, ...loaded }).stale).toBe(false);
  });

  it("sin oyentes duplicados: desmontar y avisar no lee nada", async () => {
    const view = await mounted();
    view.unmount();
    productsService.listProducts.mockClear();
    notifyCatalogChanged();
    await act(async () => undefined);
    expect(productsService.listProducts).not.toHaveBeenCalled();
  });
});
