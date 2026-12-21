import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "../api/_lib/admin.js";
import { categories, products } from "./catalog/index.js";

/** Idempotente: cada producto tiene un id fijo, así que repetirlo no duplica. */
async function seed() {
  const db = adminDb();
  const existing = new Set((await db.collection("products").select().get()).docs.map((d) => d.id));
  const batch = db.batch();
  categories.forEach(({ id, ...data }) => batch.set(db.doc(`categories/${id}`), data));
  const missing = products.filter((p) => !existing.has(p.id));
  missing.forEach(({ id, ...data }) =>
    batch.create(db.doc(`products/${id}`), { ...data, createdAt: FieldValue.serverTimestamp() }));
  await batch.commit();
  console.log(`Categorías: ${categories.length}. Productos nuevos: ${missing.length}.`);
}

await seed();
