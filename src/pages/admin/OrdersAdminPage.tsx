import { useState } from "react";
import { OrderRow } from "../../components/admin/OrderRow";
import { ErrorState, LoadingState } from "../../components/feedback/States";
import { useOrders } from "../../hooks/useOrders";
import type { OrderStatus } from "../../types/order.types";
import { ORDER_STATUSES, STATUS_LABELS } from "../../utils/order-status";

export function OrdersAdminPage() {
  const [status, setStatus] = useState<OrderStatus | "">("");
  const { orders, loading, error } = useOrders({ status: status || undefined, max: 100 });

  return (
    <>
      <h1 className="mb-4 text-3xl">Órdenes</h1>
      <select className="input mb-4 max-w-xs" aria-label="Filtrar por estado" value={status}
        onChange={(e) => setStatus(e.target.value as OrderStatus | "")}>
        <option value="">Todos los estados</option>
        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
      </select>
      {loading && <LoadingState />}
      {error && <ErrorState message="No pudimos cargar las órdenes." />}
      {!loading && !error && orders.length === 0 && <p className="card text-muted">No hay órdenes con ese estado.</p>}
      <ul className="grid gap-3">{orders.map((order) => <OrderRow key={order.id} order={order} />)}</ul>
    </>
  );
}
