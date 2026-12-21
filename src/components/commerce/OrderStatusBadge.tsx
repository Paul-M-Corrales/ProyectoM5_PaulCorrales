import type { OrderStatus } from "../../types/order.types";
import { STATUS_LABELS } from "../../utils/order-status";

const COLORS: Record<OrderStatus, string> = {
  pending: "text-accent",
  processing: "text-ink",
  completed: "text-ok",
  cancelled: "text-danger",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`rounded-full border border-current px-3 py-0.5 text-sm ${COLORS[status]}`}>{STATUS_LABELS[status]}</span>;
}
