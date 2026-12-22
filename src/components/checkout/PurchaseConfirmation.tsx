import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useSubscription, type Subscribe } from "../../hooks/useSubscription";
import { observeOrder } from "../../services/orders.service";
import type { Order } from "../../types/order.types";
import { formatPrice } from "../../utils/money";
import { orderNumber } from "../../utils/order-number";
import { OrderStatusBadge } from "../commerce/OrderStatusBadge";

/**
 * Resumen posterior a la compra. Fecha, total y estado salen de la orden guardada por el servidor: si sigue
 * pendiente se dice pendiente, nunca se presenta como pago aprobado.
 */
export const LOAD_TIMEOUT_MS = 8000;

export function PurchaseConfirmation({ orderId }: { orderId: string }) {
  // Reintentar solo vuelve a leer la orden ya creada: nunca llama de nuevo a la API de compra.
  const [attempt, setAttempt] = useState(0);
  const [slow, setSlow] = useState(false);
  const subscribe = useCallback<Subscribe<Order | null>>(
    (d, e) => observeOrder(orderId, d, e),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [orderId, attempt],
  );
  const { data: order, loading, error } = useSubscription(subscribe);
  useEffect(() => {
    if (!loading) return undefined;
    const timer = setTimeout(() => setSlow(true), LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [loading, attempt]);
  const failed = !order && (Boolean(error) || (loading && slow));
  const retry = () => { setSlow(false); setAttempt((n) => n + 1); };
  const heading = useRef<HTMLHeadingElement>(null);
  // El formulario y el modal desaparecen: el foco pasa al título para que se anuncie el resultado.
  useEffect(() => heading.current?.focus(), []);

  return (
    <section aria-labelledby="compra-registrada" className="card mx-auto grid max-w-xl gap-4">
      <h1 id="compra-registrada" ref={heading} tabIndex={-1} className="text-3xl text-ok outline-none">Compra registrada</h1>
      <p>
        Guardamos tu pedido{order && order.status !== "pending" ? "" : " y por ahora está pendiente"}.
        Es una compra de demostración: no se realizó ningún cobro.
      </p>
      <dl className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2">
        <dt className="text-muted">N.º de orden</dt><dd className="font-display font-bold">#{orderNumber(orderId)}</dd>
        <dt className="text-muted">Fecha</dt>
        <dd>{order ? order.createdAt.toLocaleString("es-AR") : loading && !failed ? "Cargando…" : "—"}</dd>
        <dt className="text-muted">Total</dt>
        <dd className="font-display font-bold">{order ? formatPrice(order.total) : loading && !failed ? "Cargando…" : "—"}</dd>
        <dt className="text-muted">Estado</dt>
        <dd>{order ? <OrderStatusBadge status={order.status} /> : loading && !failed ? "Cargando…" : "—"}</dd>
      </dl>
      {failed && (
        <div role="alert" className="grid gap-2 rounded-lg border border-danger/60 p-3">
          <p>No pudimos cargar los datos de tu orden. Tu compra ya quedó registrada: reintentar no genera otra orden.</p>
          <button type="button" className="btn btn-ghost justify-self-start" onClick={retry}>Reintentar</button>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <Link to={`/ordenes/${orderId}`} className="btn btn-primary">Ver detalle de compra</Link>
        <Link to="/catalogo" className="btn btn-ghost">Volver al catálogo</Link>
      </div>
    </section>
  );
}
