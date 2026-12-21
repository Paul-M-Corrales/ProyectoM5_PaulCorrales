import { useCallback } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { OrderItems } from "../components/commerce/OrderItems";
import { OrderStatusBadge } from "../components/commerce/OrderStatusBadge";
import { ErrorState, LoadingState } from "../components/feedback/States";
import { useSubscription, type Subscribe } from "../hooks/useSubscription";
import { observeOrder } from "../services/orders.service";
import type { Order } from "../types/order.types";

export function OrderDetailPage() {
  const { id = "" } = useParams();
  const created = (useLocation().state as { created?: boolean } | null)?.created;
  const subscribe = useCallback<Subscribe<Order | null>>((d, e) => observeOrder(id, d, e), [id]);
  const { data: order, loading, error } = useSubscription(subscribe);

  if (loading) return <LoadingState />;
  if (error || !order) return <ErrorState message="No encontramos esa compra." />;

  return (
    <div className="mx-auto grid max-w-2xl gap-4">
      {created && <p role="status" className="card text-ok">¡Listo! Registramos tu compra de demostración.</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Detalle de compra</h1>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="text-sm text-muted">{order.createdAt.toLocaleString("es-AR")}</p>
      <div className="card"><OrderItems items={order.items} total={order.total} /></div>
      <address className="card not-italic">
        {order.shipping.fullName}<br />{order.shipping.address}<br />{order.shipping.city} ({order.shipping.postalCode})
      </address>
      <Link to="/ordenes" className="text-accent underline">Volver a mis compras</Link>
    </div>
  );
}
