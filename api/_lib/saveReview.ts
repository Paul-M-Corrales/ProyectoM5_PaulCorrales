import { FieldValue } from "firebase-admin/firestore";
import type { OrderItem } from "../../src/types/order.types.js";
import { adminDb } from "./admin.js";
import { HttpError, type Caller } from "./http.js";

export async function saveReview(caller: Caller, body: unknown) {
  const { productId, rating, comment } = (body ?? {}) as Record<string, unknown>;
  if (
    typeof productId !== "string" || !/^[\w-]{1,128}$/.test(productId) ||
    typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5 ||
    typeof comment !== "string" || comment.trim().length < 3 || comment.length > 600
  ) {
    throw new HttpError(400, "Elegí un puntaje y escribí un comentario.");
  }
  const db = adminDb();
  const orders = await db.collection("orders")
    .where("userId", "==", caller.uid).where("status", "==", "completed").limit(100).get();
  const bought = orders.docs.some((d) => (d.get("items") as OrderItem[]).some((i) => i.productId === productId));
  if (!bought) throw new HttpError(403, "Podés opinar cuando tengas una compra completada de este producto.");

  const productRef = db.doc(`products/${productId}`);
  const reviewRef = db.doc(`reviews/${productId}_${caller.uid}`);
  await db.runTransaction(async (tx) => {
    const [product, previous] = await tx.getAll(productRef, reviewRef);
    if (!product?.exists) throw new HttpError(404, "El producto no existe.");
    const before = previous?.data();
    tx.update(productRef, {
      ratingSum: FieldValue.increment(rating - Number(before?.rating ?? 0)),
      ratingCount: FieldValue.increment(before ? 0 : 1),
    });
    tx.set(reviewRef, {
      productId, rating, comment: comment.trim(),
      userId: caller.uid, userName: caller.name, createdAt: FieldValue.serverTimestamp(),
    });
  });
  return { ok: true };
}
