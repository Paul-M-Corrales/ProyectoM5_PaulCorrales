import type { Order, OrderStatus } from "../types/order.types";
import type { Product } from "../types/product.types";

export interface Summary {
  revenue: number;
  orderCount: number;
  averageTicket: number;
  byStatus: Record<OrderStatus, number>;
  topProducts: { name: string; units: number }[];
  lowStock: Product[];
}

export function summarize(orders: Order[], products: Product[]): Summary {
  const byStatus: Summary["byStatus"] = { pending: 0, processing: 0, completed: 0, cancelled: 0 };
  const units = new Map<string, { name: string; units: number }>();
  let revenue = 0;
  let valid = 0;

  for (const order of orders) {
    byStatus[order.status] += 1;
    // Las canceladas no cuentan como venta.
    if (order.status === "cancelled") continue;
    revenue += order.total;
    valid += 1;
    for (const item of order.items) {
      const entry = units.get(item.productId) ?? { name: item.name, units: 0 };
      units.set(item.productId, { name: entry.name, units: entry.units + item.quantity });
    }
  }

  return {
    revenue,
    byStatus,
    orderCount: orders.length,
    averageTicket: valid ? Math.round(revenue / valid) : 0,
    topProducts: [...units.values()].sort((a, b) => b.units - a.units).slice(0, 5),
    lowStock: products.filter((p) => p.active && p.stock <= 5).sort((a, b) => a.stock - b.stock).slice(0, 8),
  };
}
