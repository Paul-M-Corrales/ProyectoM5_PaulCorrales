import type { OrderItem } from "../../types/order.types";
import { formatPrice } from "../../utils/money";

export function OrderItems({ items, total }: { items: OrderItem[]; total: number }) {
  return (
    <div>
      <ul className="divide-y divide-raised">
        {items.map((item) => (
          <li key={item.productId} className="flex justify-between gap-3 py-2">
            <span>{item.quantity} × {item.name}</span>
            <span className="whitespace-nowrap">{formatPrice(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex justify-between font-display text-xl font-bold">
        <span>Total</span><span>{formatPrice(total)}</span>
      </p>
    </div>
  );
}
