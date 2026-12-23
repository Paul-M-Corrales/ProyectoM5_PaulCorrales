import { useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { FavoriteButton } from "../components/commerce/FavoriteButton";
import { ProductImage } from "../components/commerce/ProductImage";
import { RatingStars } from "../components/commerce/RatingStars";
import { ReviewSection } from "../components/commerce/ReviewSection";
import { StockLabel } from "../components/commerce/StockLabel";
import { EmptyState, ErrorState, LoadingState } from "../components/feedback/States";
import { Button } from "../components/ui/Button";
import { useCart } from "../contexts/cart/useCart";
import { useCartActions } from "../hooks/useCartActions";
import { useSubscription, type Subscribe } from "../hooks/useSubscription";
import { observeProduct } from "../services/products.service";
import type { Product } from "../types/product.types";
import { formatPrice } from "../utils/money";

export function ProductPage() {
  const { id = "" } = useParams();
  const subscribe = useCallback<Subscribe<Product | null>>((d, e) => observeProduct(id, d, e), [id]);
  const { data: product, loading, error } = useSubscription(subscribe);
  const { lines, ready } = useCart();
  const { addProduct } = useCartActions();

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message="No pudimos cargar el producto." />;
  if (!product?.active) {
    return <EmptyState title="Ese producto no está disponible"><Link to="/catalogo" className="btn btn-ghost">Ver catálogo</Link></EmptyState>;
  }
  const inCart = lines.find((l) => l.productId === product.id)?.quantity ?? 0;

  return (
    <>
      <article className="grid gap-8 md:grid-cols-2">
        <ProductImage src={product.imageUrl} alt={product.name} priority />
        <div className="grid content-start gap-4">
          <p className="text-muted">{product.brand}</p>
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-3xl">{product.name}</h1>
            <FavoriteButton productId={product.id} name={product.name} />
          </div>
          <RatingStars sum={product.ratingSum} count={product.ratingCount} />
          <p className="font-display text-3xl font-bold">{formatPrice(product.price)}</p>
          <StockLabel stock={product.stock} />
          <p>{product.description}</p>
          <Button disabled={!ready || inCart >= product.stock} onClick={() => addProduct(product)}>Agregar al carrito</Button>
          {inCart > 0 && <p role="status" className="text-sm text-muted">Tenés {inCart} en el <Link to="/carrito" className="text-accent underline">carrito</Link>.</p>}
          <dl className="card grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {Object.entries(product.specs).map(([key, value]) => (
              <div key={key} className="contents"><dt className="text-muted">{key}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </div>
      </article>
      <ReviewSection key={product.id} productId={product.id} />
    </>
  );
}
