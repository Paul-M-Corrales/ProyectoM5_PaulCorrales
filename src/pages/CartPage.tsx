import { Link } from "react-router-dom";
import { CartLineItem } from "../components/commerce/CartLineItem";
import { EmptyState, FormError, LoadingState } from "../components/feedback/States";
import { useCart } from "../contexts/cart/useCart";
import { formatPrice } from "../utils/money";

export function CartPage() {
  const { lines, total, count, ready, canCheckout, error } = useCart();

  if (error && !ready) return <FormError message={error} />;
  if (!ready) return <LoadingState label="Recuperando tu carrito…" />;
  if (lines.length === 0) {
    return <EmptyState title="Tu carrito está vacío"><Link to="/catalogo" className="btn btn-primary">Ver catálogo</Link></EmptyState>;
  }

  return (
    <>
      <h1 className="mb-5 text-3xl">Carrito</h1>
      <FormError message={error} />
      <ul className="grid gap-3">{lines.map((line) => <CartLineItem key={line.productId} line={line} />)}</ul>
      <div className="card mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="font-display text-2xl font-bold">{count} {count === 1 ? "producto" : "productos"} · {formatPrice(total)}</p>
        {canCheckout
          ? <Link to="/checkout" className="btn btn-primary">Continuar compra</Link>
          : <p className="text-sm text-muted">Revisá los productos marcados para continuar.</p>}
      </div>
    </>
  );
}
