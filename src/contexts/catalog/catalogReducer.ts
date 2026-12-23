import type { Cursor } from "../../services/products.service";
import type { CatalogFilters, Product } from "../../types/product.types";

export interface CatalogState {
  filters: CatalogFilters;
  items: Product[];
  cursor: Cursor;
  hasMore: boolean;
  status: "loading" | "loadingMore" | "ready" | "error";
  /** true si el servidor cambió (compra, cancelación, edición) después de la última lectura de este catálogo. */
  stale: boolean;
}

export type CatalogAction =
  | { type: "filters"; filters: Partial<CatalogFilters> }
  | { type: "request"; append: boolean }
  | { type: "success"; append: boolean; items: Product[]; cursor: Cursor; hasMore: boolean; upToDate?: boolean }
  | { type: "refreshed"; items: Product[]; cursor: Cursor; hasMore: boolean; upToDate: boolean }
  | { type: "stale" }
  | { type: "failure" };

export const initialCatalogState: CatalogState = {
  filters: { categoryId: "", search: "", sort: "name" },
  items: [],
  cursor: null,
  hasMore: false,
  status: "loading",
  stale: false,
};

export function catalogReducer(state: CatalogState, action: CatalogAction): CatalogState {
  switch (action.type) {
    case "filters":
      return { ...state, filters: { ...state.filters, ...action.filters } };
    case "request":
      return action.append
        ? { ...state, status: "loadingMore" }
        : { ...state, status: "loading", items: [], cursor: null, hasMore: false };
    case "success": {
      const known = new Set(action.append ? state.items.map((p) => p.id) : []);
      const fresh = action.items.filter((p) => !known.has(p.id));
      return {
        ...state,
        status: "ready",
        items: action.append ? [...state.items, ...fresh] : fresh,
        cursor: action.cursor,
        hasMore: action.hasMore,
        // Paginar no relee lo ya mostrado: solo una lectura desde el inicio deja el catálogo al día.
        stale: action.append ? state.stale : !(action.upToDate ?? true),
      };
    }
    case "refreshed":
      // Relectura silenciosa: mismas consultas y misma extensión, sin vaciar la grilla ni cambiar filtros.
      return { ...state, status: "ready", items: action.items, cursor: action.cursor, hasMore: action.hasMore, stale: !action.upToDate };
    case "stale":
      return { ...state, stale: true };
    case "failure":
      return { ...state, status: "error" };
  }
}
