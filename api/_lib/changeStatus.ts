import { FieldValue } from "firebase-admin/firestore";
import type { OrderItem, OrderStatus } from "../../src/types/order.types.js";
import { canTransition, isOrderStatus } from "../../src/utils/order-status.js";
import { adminDb } from "./admin.js";
import { HttpError, type Caller } from "./http.js";

export async function changeStatus(caller: Caller, body: unknown) {
  if (!caller.isAdmin) throw new HttpError(403, "Solo un administrador puede hacer esto.");
  const { orderId, status } = (body ?? {}) as { orderId?: unknown; status?: unknown };
  if (typeof orderId !== "string" || !/^[\w-]{1,200}$/.test(orderId) || !isOrderStatus(status)) {
    throw new HttpError(400, "Datos inválidos.");
  }
  const db = adminDb();
  const orderRef = db.doc(`orders/${orderId}`);

  await db.runTransaction(async (tx) => {
    const order = (await tx.get(orderRef)).data();
    if (!order) throw new HttpError(404, "La orden no existe.");
    if (!canTransition(order.status as OrderStatus, status)) {
      throw new HttpError(409, "Ese cambio de estado no está permitido.");
    }
    if (status === "cancelled") {
      // Devuelve el stock de los productos que todavía existen.
      const items = order.items as OrderItem[];
      const snapshots = await tx.getAll(...items.map((i) => db.doc(`products/${i.productId}`)));
      snapshots.forEach((snapshot, index) => {
        if (snapshot.exists) tx.update(snapshot.ref, { stock: FieldValue.increment(items[index]!.quantity) });
      });
    }
    tx.update(orderRef, { status, updatedAt: FieldValue.serverTimestamp() });
  });
  return { status };
}
