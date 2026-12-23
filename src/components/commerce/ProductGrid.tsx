import type { Product } from "../../types/product.types";
import { ProductCard } from "./ProductCard";

/** Cantidad de tarjetas que se ven sin desplazarse en escritorio: sus fotos no se difieren. */
const ABOVE_THE_FOLD = 4;

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <ul className="product-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => (
        <li key={product.id} className="grid">
          <ProductCard product={product} priority={index < ABOVE_THE_FOLD} />
        </li>
      ))}
    </ul>
  );
}
