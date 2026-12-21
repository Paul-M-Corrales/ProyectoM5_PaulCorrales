import { useCallback, useEffect, useMemo, useReducer, useRef, type ReactNode } from "react";
import { useDebounce } from "../../hooks/useDebounce";
import { listProducts, type Cursor } from "../../services/products.service";
import type { CatalogFilters } from "../../types/product.types";
import { CatalogContext } from "./CatalogContext";
import { catalogReducer, initialCatalogState } from "./catalogReducer";

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(catalogReducer, initialCatalogState);
  const { categoryId, sort } = state.filters;
  const search = useDebounce(state.filters.search, 400);
  // Descarta respuestas de búsquedas que ya quedaron viejas.
  const latest = useRef(0);

  const load = useCallback(
    async (cursor: Cursor) => {
      const request = ++latest.current;
      const append = cursor !== null;
      dispatch({ type: "request", append });
      try {
        const page = await listProducts({ categoryId, sort, search }, cursor);
        if (request === latest.current) dispatch({ type: "success", append, ...page });
      } catch (error) {
        console.error(error);
        if (request === latest.current) dispatch({ type: "failure" });
      }
    },
    [categoryId, sort, search],
  );

  useEffect(() => {
    void load(null);
  }, [load]);

  const setFilters = useCallback(
    (filters: Partial<CatalogFilters>) => dispatch({ type: "filters", filters }),
    [],
  );

  const value = useMemo(
    () => ({
      ...state,
      setFilters,
      loadMore: () => void (state.status === "ready" && state.hasMore && load(state.cursor)),
      reload: () => void load(null),
    }),
    [state, setFilters, load],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}
