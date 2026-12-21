import { act, waitFor } from "@testing-library/react";
import { makeProduct } from "../../test/fixtures";
import { productsService } from "../../test/mocks/services";
import { renderHookWithProviders } from "../../test/renderWithProviders";
import { catalogReducer, initialCatalogState } from "./catalogReducer";
import { useCatalog } from "./useCatalog";

const page = (id: string, hasMore: boolean) => ({ items: [makeProduct({ id })], cursor: { id } as never, hasMore });

describe("catálogo", () => {
  it("el reducer no repite productos al paginar", () => {
    const first = catalogReducer(initialCatalogState, { type: "success", append: false, ...page("a", true) });
    const second = catalogReducer(first, { type: "success", append: true, ...page("a", false) });
    expect(second.items).toHaveLength(1);
    expect(catalogReducer(second, { type: "request", append: true }).items).toHaveLength(1);
    expect(catalogReducer(second, { type: "request", append: false }).items).toHaveLength(0);
  });

  it("pagina, aplica debounce a la búsqueda y permite reintentar", async () => {
    productsService.listProducts.mockReset();
    productsService.listProducts
      .mockResolvedValueOnce(page("a", true))
      .mockResolvedValueOnce(page("b", false))
      .mockRejectedValueOnce(new Error("sin red"))
      .mockResolvedValue(page("c", false));
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { result } = renderHookWithProviders(() => useCatalog());

    await waitFor(() => expect(result.current.hasMore).toBe(true));
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.items.map((p) => p.id)).toEqual(["a", "b"]));
    act(() => {
      result.current.setFilters({ search: "mo" });
      result.current.setFilters({ search: "mouse" });
    });
    await waitFor(() => expect(result.current.status).toBe("error"));
    // Dos pulsaciones seguidas producen una sola consulta.
    expect(productsService.listProducts).toHaveBeenCalledTimes(3);
    expect(productsService.listProducts).toHaveBeenLastCalledWith(expect.objectContaining({ search: "mouse" }), null);
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.items.map((p) => p.id)).toEqual(["c"]));
  });
});
