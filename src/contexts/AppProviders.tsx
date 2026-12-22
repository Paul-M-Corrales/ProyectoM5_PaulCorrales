import type { ReactNode } from "react";
import { AuthProvider } from "./auth/AuthProvider";
import { CartProvider } from "./cart/CartProvider";
import { CatalogProvider } from "./catalog/CatalogProvider";
import { FavoritesProvider } from "./favorites/FavoritesProvider";
import { ToastProvider } from "./toast/ToastProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <FavoritesProvider>
          <CartProvider>
            <CatalogProvider>{children}</CatalogProvider>
          </CartProvider>
        </FavoritesProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
