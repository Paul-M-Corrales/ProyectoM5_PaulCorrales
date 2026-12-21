import { createContext } from "react";

export interface FavoritesContextValue {
  ids: string[];
  loading: boolean;
  error: Error | null;
  isFavorite: (productId: string) => boolean;
  toggle: (productId: string) => Promise<void>;
}

export const FavoritesContext = createContext<FavoritesContextValue | null>(null);
