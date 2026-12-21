import { useCallback } from "react";
import { observeOrders, type OrderQuery } from "../services/orders.service";
import type { Order } from "../types/order.types";
import { useSubscription, type Subscribe } from "./useSubscription";

export function useOrders({ userId, status, max }: OrderQuery) {
  const subscribe = useCallback<Subscribe<Order[]>>(
    (onData, onError) => observeOrders({ userId, status, max }, onData, onError),
    [userId, status, max],
  );
  const { data, loading, error } = useSubscription(subscribe);
  return { orders: data ?? [], loading, error };
}
