import type { Cursor } from "../../services/products.service";
import type { CatalogFilters, Product } from "../../types/product.types";

export interface CatalogState {
  filters: CatalogFilters;
  items: Product[];
  cursor: Cursor;
  hasMore: boolean;
  status: "loading" | "loadingMore" | "ready" | "error";
}

export type CatalogAction =
  | { type: "filters"; filters: Partial<CatalogFilters> }
  | { type: "request"; append: boolean }
  | { type: "success"; append: boolean; items: Product[]; cursor: Cursor; hasMore: boolean }
  | { type: "failure" };

export const initialCatalogState: CatalogState = {
  filters: { categoryId: "", search: "", sort: "name" },
  items: [],
  cursor: null,
  hasMore: false,
  status: "loading",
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
      };
    }
    case "failure":
      return { ...state, status: "error" };
  }
}
