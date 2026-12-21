import type { ReactNode } from "react";
import { AuthProvider } from "./auth/AuthProvider";
import { CartProvider } from "./cart/CartProvider";
import { CatalogProvider } from "./catalog/CatalogProvider";
import { FavoritesProvider } from "./favorites/FavoritesProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <CartProvider>
          <CatalogProvider>{children}</CatalogProvider>
        </CartProvider>
      </FavoritesProvider>
    </AuthProvider>
  );
}
