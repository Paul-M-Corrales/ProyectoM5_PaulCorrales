import { useCallback, useEffect, useMemo, useReducer, useRef, type ReactNode } from "react";
import { useDebounce } from "../../hooks/useDebounce";
import { subscribeCatalogChanges } from "../../services/catalogSync";
import { listProducts, PAGE_SIZE, type Cursor } from "../../services/products.service";
import type { CatalogFilters } from "../../types/product.types";
import { CatalogContext } from "./CatalogContext";
import { catalogReducer, initialCatalogState } from "./catalogReducer";

/** Aunque nadie avise, el catálogo se relee al volver a mostrarlo si pasaron más de 2 minutos (compras de otras personas). */
export const CATALOG_MAX_AGE_MS = 120_000;

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(catalogReducer, initialCatalogState);
  const { categoryId, sort } = state.filters;
  const search = useDebounce(state.filters.search, 400);
  // Descarta respuestas viejas: cada lectura toma un número y solo la última puede escribir el estado.
  const latest = useRef(0);
  // Cuenta los avisos de cambio del servidor: una lectura iniciada antes de un aviso no deja el catálogo «al día».
  const epoch = useRef(0);
  const loadedAt = useRef(0);
  const refreshing = useRef(0);
  const shown = state.items.length;

  const load = useCallback(
    async (cursor: Cursor) => {
      const request = ++latest.current;
      const seen = epoch.current;
      const append = cursor !== null;
      dispatch({ type: "request", append });
      try {
        const page = await listProducts({ categoryId, sort, search }, cursor);
        if (request !== latest.current) return;
        loadedAt.current = Date.now();
        dispatch({ type: "success", append, ...page, upToDate: seen === epoch.current });
      } catch (error) {
        console.error(error);
        if (request === latest.current) dispatch({ type: "failure" });
      }
    },
    [categoryId, sort, search],
  );

  /** Vuelve a leer, desde el servidor, todo lo que ya se mostró; no toca filtros, orden ni búsqueda. */
  const refresh = useCallback(async () => {
    const request = ++latest.current;
    refreshing.current = request;
    const seen = epoch.current;
    try {
      const page = await listProducts({ categoryId, sort, search }, null, Math.max(PAGE_SIZE, shown));
      if (request !== latest.current) return;
      loadedAt.current = Date.now();
      dispatch({ type: "refreshed", ...page, upToDate: seen === epoch.current });
    } catch (error) {
      console.error(error); // silencioso: se sigue mostrando lo último que se leyó y se reintenta al volver
    } finally {
      if (refreshing.current === request) refreshing.current = 0;
    }
  }, [categoryId, sort, search, shown]);

  useEffect(() => {
    void load(null);
  }, [load]);

  // Un único oyente por proveedor: los servicios avisan cuando una operación confirmada cambió el stock o los productos.
  useEffect(
    () => subscribeCatalogChanges(() => {
      epoch.current += 1;
      dispatch({ type: "stale" });
    }),
    [],
  );

  const revalidate = useCallback(() => {
    if (state.status !== "ready" || refreshing.current !== 0) return;
    if (state.stale || Date.now() - loadedAt.current > CATALOG_MAX_AGE_MS) void refresh();
  }, [state.status, state.stale, refresh]);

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
      revalidate,
    }),
    [state, setFilters, load, revalidate],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}
