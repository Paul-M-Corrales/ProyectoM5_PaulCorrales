import { Link } from "react-router-dom";
import { OrderStatusBadge } from "../components/commerce/OrderStatusBadge";
import { EmptyState, ErrorState, LoadingState } from "../components/feedback/States";
import { useAuth } from "../contexts/auth/useAuth";
import { useOrders } from "../hooks/useOrders";
import { formatPrice } from "../utils/money";

export function OrdersPage() {
  const { user } = useAuth();
  const { orders, loading, error } = useOrders({ userId: user?.uid, max: 50 });

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message="No pudimos cargar tus compras." />;
  if (orders.length === 0) {
    return <EmptyState title="Todavía no hiciste compras"><Link to="/catalogo" className="btn btn-primary">Ver catálogo</Link></EmptyState>;
  }

  return (
    <>
      <h1 className="mb-5 text-3xl">Mis compras</h1>
      <ul className="grid gap-3">
        {orders.map((order) => (
          <li key={order.id}>
            <Link to={`/ordenes/${order.id}`} className="card flex flex-wrap items-center justify-between gap-3 hover:bg-raised">
              <span>{order.createdAt.toLocaleDateString("es-AR")} · {order.items.length} ítem(s)</span>
              <span className="font-display font-bold">{formatPrice(order.total)}</span>
              <OrderStatusBadge status={order.status} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
