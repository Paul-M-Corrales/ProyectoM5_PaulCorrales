import { createContext } from "react";
import type { CatalogFilters } from "../../types/product.types";
import type { CatalogState } from "./catalogReducer";

export interface CatalogContextValue extends CatalogState {
  setFilters: (filters: Partial<CatalogFilters>) => void;
  loadMore: () => void;
  reload: () => void;
}

export const CatalogContext = createContext<CatalogContextValue | null>(null);
