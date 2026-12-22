import { useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ConfirmPurchaseModal } from "../components/checkout/ConfirmPurchaseModal";
import { PurchaseConfirmation } from "../components/checkout/PurchaseConfirmation";
import { ShippingForm } from "../components/checkout/ShippingForm";
import { OrderItems } from "../components/commerce/OrderItems";
import { LoadingState } from "../components/feedback/States";
import { useCart } from "../contexts/cart/useCart";
import { useToast } from "../contexts/toast/useToast";
import { useAsyncAction } from "../hooks/useAsyncAction";
import { createOrder } from "../services/orders.service";
import type { Shipping } from "../types/order.types";
import { orderNumber } from "../utils/order-number";

const EMPTY_SHIPPING: Shipping = { fullName: "", address: "", city: "", postalCode: "" };

export function CheckoutPage() {
  const { lines, total, ready, canCheckout, clear } = useCart();
  const [shipping, setShipping] = useState<Shipping>(EMPTY_SHIPPING);
  const [reviewing, setReviewing] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const action = useAsyncAction();
  const toast = useToast();
  // Misma clave en cada reintento: el servidor no puede crear dos órdenes.
  const idempotencyKey = useRef(crypto.randomUUID());

  if (orderId) return <PurchaseConfirmation orderId={orderId} />;
  // Hasta que no llegan los datos de los productos del carrito no se puede saber si se puede comprar.
  if (!ready || lines.some((l) => l.product === undefined)) return <LoadingState />;
  if (!canCheckout && !action.pending) return <Navigate to="/carrito" replace />;

  const items = lines.flatMap((l) => l.product
    ? [{ productId: l.productId, name: l.product.name, imageUrl: l.product.imageUrl, price: l.product.price, quantity: l.quantity }]
    : []);

  const edit = () => {
    action.reset();
    setReviewing(false);
  };

  // La orden recién se crea acá, al confirmar el modal. Si falla, el carrito queda como estaba.
  const confirm = () => action.run(async () => {
    const { orderId: id } = await createOrder({
      shipping,
      idempotencyKey: idempotencyKey.current,
      items: lines.map(({ productId, quantity }) => ({ productId, quantity })),
    });
    setOrderId(id);
    setReviewing(false);
    clear();
    toast.success(`Orden #${orderNumber(id)} registrada. Estado: pendiente.`, "Compra registrada");
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <ShippingForm shipping={shipping} onChange={setShipping} onReview={() => setReviewing(true)} />
      <section className="card content-start" aria-label="Resumen del pedido">
        <OrderItems items={items} total={total} />
        <Link to="/carrito" className="mt-3 inline-block text-accent underline">Modificar carrito</Link>
      </section>
      {reviewing && (
        <ConfirmPurchaseModal shipping={shipping} items={items} total={total} pending={action.pending}
          error={action.error} onEdit={edit} onConfirm={() => void confirm()} />
      )}
    </div>
  );
}
