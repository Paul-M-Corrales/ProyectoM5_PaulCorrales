import { adminAuth, adminDb } from "../api/_lib/admin.js";

/** Uso: npm run set-admin -- correo@ejemplo.com (la cuenta debe haber ingresado una vez). */
const email = process.argv[2];
if (!email) throw new Error("Indicá el correo de la cuenta.");
const { uid } = await adminAuth().getUserByEmail(email);
await adminDb().doc(`users/${uid}`).update({ role: "admin" });
console.log("Listo: la cuenta ahora es administradora.");
