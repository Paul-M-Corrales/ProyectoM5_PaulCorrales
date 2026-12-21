import { useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { OrderItems } from "../components/commerce/OrderItems";
import { FormError, LoadingState } from "../components/feedback/States";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { useCart } from "../contexts/cart/useCart";
import { useAsyncAction } from "../hooks/useAsyncAction";
import { createOrder } from "../services/orders.service";
import type { Shipping } from "../types/order.types";

const FIELDS: { key: keyof Shipping; label: string; autoComplete: string; max: number }[] = [
  { key: "fullName", label: "Nombre y apellido", autoComplete: "name", max: 80 },
  { key: "address", label: "Dirección", autoComplete: "street-address", max: 120 },
  { key: "city", label: "Ciudad", autoComplete: "address-level2", max: 60 },
  { key: "postalCode", label: "Código postal", autoComplete: "postal-code", max: 10 },
];

export function CheckoutPage() {
  const { lines, total, ready, canCheckout, clear } = useCart();
  const [shipping, setShipping] = useState<Shipping>({ fullName: "", address: "", city: "", postalCode: "" });
  const action = useAsyncAction();
  const navigate = useNavigate();
  // Misma clave en cada reintento: el servidor no puede crear dos órdenes.
  const idempotencyKey = useRef(crypto.randomUUID());
  const done = useRef(false);

  if (!ready) return <LoadingState />;
  if (!canCheckout && !done.current && !action.pending) return <Navigate to="/carrito" replace />;

  const items = lines.flatMap((l) => l.product
    ? [{ productId: l.productId, name: l.product.name, imageUrl: l.product.imageUrl, price: l.product.price, quantity: l.quantity }]
    : []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await action.run(async () => {
      const { orderId } = await createOrder({
        shipping,
        idempotencyKey: idempotencyKey.current,
        items: lines.map(({ productId, quantity }) => ({ productId, quantity })),
      });
      done.current = true;
      clear();
      navigate(`/ordenes/${orderId}`, { replace: true, state: { created: true } });
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={submit} className="card grid content-start gap-4">
        <h1 className="text-2xl">Finalizar compra</h1>
        {FIELDS.map(({ key, label, autoComplete, max }) => (
          <Field key={key} label={label} autoComplete={autoComplete} required minLength={2} maxLength={max}
            value={shipping[key]} onChange={(e) => setShipping({ ...shipping, [key]: e.target.value })} />
        ))}
        <p className="rounded-xl bg-raised p-3 text-sm">Pago simulado: no se piden datos de tarjeta ni se cobra dinero.</p>
        <FormError message={action.error} />
        <Button type="submit" disabled={action.pending}>{action.pending ? "Confirmando…" : "Simular pago y confirmar"}</Button>
      </form>
      <section className="card content-start" aria-label="Resumen del pedido">
        <OrderItems items={items} total={total} />
        <Link to="/carrito" className="mt-3 inline-block text-accent underline">Modificar carrito</Link>
      </section>
    </div>
  );
}
