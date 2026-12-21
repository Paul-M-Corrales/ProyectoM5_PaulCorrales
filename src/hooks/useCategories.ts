import { observeCategories } from "../services/categories.service";
import type { Category } from "../types/product.types";
import { useSubscription } from "./useSubscription";

export function useCategories() {
  const { data, loading, error } = useSubscription<Category[]>(observeCategories);
  return { categories: data ?? [], loading, error };
}
