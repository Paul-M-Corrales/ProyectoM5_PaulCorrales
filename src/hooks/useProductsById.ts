import { useEffect, useState } from "react";
import { observeProduct } from "../services/products.service";
import type { Product } from "../types/product.types";

/** Productos en vivo para una lista de ids. null = ya no existe; undefined = cargando. */
export function useProductsById(ids: string[]) {
  const [products, setProducts] = useState<Record<string, Product | null>>({});
  const key = [...ids].sort().join(",");

  useEffect(() => {
    const stops = key
      .split(",")
      .filter(Boolean)
      .map((id) => {
        const save = (product: Product | null) => setProducts((all) => ({ ...all, [id]: product }));
        return observeProduct(id, save, () => save(null));
      });
    return () => stops.forEach((stop) => stop());
  }, [key]);

  return products;
}
