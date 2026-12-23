import { Link } from "react-router-dom";
import { useCart } from "../../contexts/cart/useCart";
import { useCartActions } from "../../hooks/useCartActions";
import type { Product } from "../../types/product.types";
import { formatPrice } from "../../utils/money";
import { Button } from "../ui/Button";
import { FavoriteButton } from "./FavoriteButton";
import { ProductImage } from "./ProductImage";
import { StockLabel } from "./StockLabel";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { ready } = useCart();
  const { addProduct } = useCartActions();
  const soldOut = product.stock === 0;

  return (
    <article className="card relative flex flex-col gap-2">
      <div className="absolute top-6 right-6">
        <FavoriteButton productId={product.id} name={product.name} />
      </div>
      <ProductImage src={product.imageUrl} alt={product.name} priority={priority} />
      <p className="text-sm text-muted">{product.brand}</p>
      <h2 className="leading-snug">
        <Link to={`/producto/${product.id}`} className="hover:text-accent">{product.name}</Link>
      </h2>
      <div className="mt-auto flex items-baseline justify-between gap-2">
        <p className="font-display text-xl font-bold">{formatPrice(product.price)}</p>
        <StockLabel stock={product.stock} />
      </div>
      <Button disabled={soldOut || !ready} onClick={() => addProduct(product)}>
        {soldOut ? "Sin stock" : "Agregar al carrito"}
      </Button>
    </article>
  );
}
