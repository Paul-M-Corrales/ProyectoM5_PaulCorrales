import { useCallback, useMemo, type ReactNode } from "react";
import { useSubscription, type Subscribe } from "../../hooks/useSubscription";
import { observeFavorites, setFavorite } from "../../services/favorites.service";
import { useAuth } from "../auth/useAuth";
import { FavoritesContext, type FavoritesContextValue } from "./FavoritesContext";

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const uid = useAuth().user?.uid;
  const subscribe = useCallback<Subscribe<string[]>>(
    (onData, onError) => observeFavorites(uid ?? "", onData, onError),
    [uid],
  );
  const { data, loading, error } = useSubscription(uid ? subscribe : null);

  const value = useMemo<FavoritesContextValue>(() => {
    const ids = data ?? [];
    return {
      ids,
      loading,
      error,
      isFavorite: (productId) => ids.includes(productId),
      toggle: async (productId) => {
        if (uid) await setFavorite(uid, productId, !ids.includes(productId));
      },
    };
  }, [data, loading, error, uid]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
