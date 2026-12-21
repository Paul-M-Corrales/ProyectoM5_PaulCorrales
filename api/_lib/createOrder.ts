import { FieldValue } from "firebase-admin/firestore";
import { parseOrderRequest } from "../../src/utils/validation.js";
import { adminDb } from "./admin.js";
import { HttpError, type Caller } from "./http.js";

export async function createOrder(caller: Caller, body: unknown) {
  const request = parseOrderRequest(body);
  if (!request) throw new HttpError(400, "Revisá los datos del pedido.");
  const db = adminDb();
  // El id depende de la clave: repetir el pedido no crea otra orden.
  const orderRef = db.doc(`orders/${caller.uid}_${request.idempotencyKey}`);

  await db.runTransaction(async (tx) => {
    if ((await tx.get(orderRef)).exists) return;
    const refs = request.items.map((item) => db.doc(`products/${item.productId}`));
    const snapshots = await tx.getAll(...refs);
    const items = request.items.map((item, index) => {
      const product = snapshots[index]?.data();
      if (!product || product.active !== true) throw new HttpError(409, "Un producto ya no está disponible.");
      if (Number(product.stock) < item.quantity) {
        throw new HttpError(409, `No hay stock suficiente de ${String(product.name)}.`);
      }
      return {
        productId: item.productId,
        name: String(product.name),
        imageUrl: String(product.imageUrl),
        price: Number(product.price),
        quantity: item.quantity,
      };
    });
    items.forEach((item, index) => {
      tx.update(refs[index]!, { stock: FieldValue.increment(-item.quantity) });
    });
    tx.create(orderRef, {
      userId: caller.uid,
      userEmail: caller.email,
      items,
      total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      status: "pending",
      shipping: request.shipping,
      createdAt: FieldValue.serverTimestamp(),
    });
    tx.delete(db.doc(`carts/${caller.uid}`));
  });
  return { orderId: orderRef.id };
}
