import { Link } from "react-router-dom";
import type { DetailedLine } from "../../contexts/cart/cart.types";
import { useCart } from "../../contexts/cart/useCart";
import { useCartActions } from "../../hooks/useCartActions";
import { formatPrice } from "../../utils/money";
import { MAX_QUANTITY } from "../../utils/validation";
import { Button } from "../ui/Button";
import { ProductImage } from "./ProductImage";
import { QuantityStepper } from "./QuantityStepper";

export function CartLineItem({ line }: { line: DetailedLine }) {
  const { setQuantity } = useCart();
  const { removeProduct } = useCartActions();
  const { product, productId, quantity, problem } = line;
  const name = product?.name ?? "Producto no disponible";

  return (
    <li className="card flex flex-wrap items-center gap-4">
      <ProductImage src={product?.imageUrl ?? ""} alt="" className="w-24" />
      <div className="min-w-40 flex-1">
        <h3><Link to={`/producto/${productId}`} className="hover:text-accent">{name}</Link></h3>
        {product && <p className="text-sm text-muted">{formatPrice(product.price)} c/u</p>}
        {problem && <p role="alert" className="text-sm text-danger">{problem}</p>}
      </div>
      {product && product.stock > 0 && (
        <QuantityStepper label={name} value={quantity} max={Math.min(product.stock, MAX_QUANTITY)}
          onChange={(next) => setQuantity(productId, next)} />
      )}
      {product && <p className="w-32 text-right font-display font-bold">{formatPrice(product.price * quantity)}</p>}
      <Button variant="danger" onClick={() => removeProduct(productId, name)} aria-label={`Quitar ${name}`}>Quitar</Button>
    </li>
  );
}
