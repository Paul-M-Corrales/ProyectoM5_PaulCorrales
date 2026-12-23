import { createContext } from "react";
import type { CatalogFilters } from "../../types/product.types";
import type { CatalogState } from "./catalogReducer";

export interface CatalogContextValue extends CatalogState {
  setFilters: (filters: Partial<CatalogFilters>) => void;
  loadMore: () => void;
  reload: () => void;
  /** Relee el catálogo si cambió en el servidor o quedó viejo; no hace nada si está al día. */
  revalidate: () => void;
}

export const CatalogContext = createContext<CatalogContextValue | null>(null);
