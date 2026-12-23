import {
  collection, doc, limit, onSnapshot, orderBy, query, where, type QueryConstraint,
} from "firebase/firestore";
import { db } from "../config/firebase";
import type { NewOrderRequest, Order, OrderStatus } from "../types/order.types";
import { apiPost } from "./api.client";
import { afterCatalogChange } from "./catalogSync";
import { toEntity } from "./mappers";

export interface OrderQuery {
  userId?: string;
  status?: OrderStatus;
  max?: number;
}

export function observeOrders(
  { userId, status, max = 100 }: OrderQuery,
  onData: (orders: Order[]) => void,
  onError: (error: Error) => void,
) {
  const constraints: QueryConstraint[] = [];
  if (userId) constraints.push(where("userId", "==", userId));
  if (status) constraints.push(where("status", "==", status));
  constraints.push(orderBy("createdAt", "desc"), limit(max));
  return onSnapshot(
    query(collection(db, "orders"), ...constraints),
    (snapshot) => onData(snapshot.docs.map((d) => toEntity<Order>(d))),
    onError,
  );
}

export function observeOrder(id: string, onData: (order: Order | null) => void, onError: (e: Error) => void) {
  return onSnapshot(
    doc(db, "orders", id),
    (snapshot) => onData(snapshot.exists() ? toEntity<Order>(snapshot) : null),
    onError,
  );
}

// Crear u operar una orden cambia el stock en el servidor: el catálogo debe volver a leerlo.
export const createOrder = (request: NewOrderRequest) => afterCatalogChange(apiPost<{ orderId: string }>("orders", request));

export const changeOrderStatus = (orderId: string, status: OrderStatus) =>
  afterCatalogChange(apiPost<{ status: OrderStatus }>("order-status", { orderId, status }));
