import { useAsyncAction } from "../../hooks/useAsyncAction";
import { changeOrderStatus } from "../../services/orders.service";
import type { Order } from "../../types/order.types";
import { formatPrice } from "../../utils/money";
import { nextStatuses, STATUS_LABELS } from "../../utils/order-status";
import { OrderItems } from "../commerce/OrderItems";
import { OrderStatusBadge } from "../commerce/OrderStatusBadge";
import { FormError } from "../feedback/States";
import { Button } from "../ui/Button";

export function OrderRow({ order }: { order: Order }) {
  const action = useAsyncAction();
  return (
    <li className="card grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>{order.createdAt.toLocaleString("es-AR")} · {order.userEmail}</span>
        <span className="font-display font-bold">{formatPrice(order.total)}</span>
        <OrderStatusBadge status={order.status} />
      </div>
      <details>
        <summary className="cursor-pointer text-sm text-muted">Ver productos y envío</summary>
        <OrderItems items={order.items} total={order.total} />
        <p className="mt-2 text-sm">{order.shipping.fullName}, {order.shipping.address}, {order.shipping.city}</p>
      </details>
      <div className="flex flex-wrap gap-2">
        {nextStatuses(order.status).map((status) => (
          <Button key={status} variant={status === "cancelled" ? "danger" : "ghost"} disabled={action.pending}
            onClick={() => void action.run(() => changeOrderStatus(order.id, status))}>
            Pasar a {STATUS_LABELS[status].toLowerCase()}
          </Button>
        ))}
      </div>
      <FormError message={action.error} />
    </li>
  );
}
