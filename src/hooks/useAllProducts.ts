import { observeAllProducts } from "../services/products.service";
import type { Product } from "../types/product.types";
import { useSubscription } from "./useSubscription";

export function useAllProducts() {
  const { data, loading, error } = useSubscription<Product[]>(observeAllProducts);
  return { products: data ?? [], loading, error };
}
