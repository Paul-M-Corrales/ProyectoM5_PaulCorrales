import { createHash } from "node:crypto";
import { GetObjectCommand, HeadObjectCommand, PutObjectCommand, type S3Client } from "@aws-sdk/client-s3";
import { adminDb } from "../api/_lib/admin.js";
import { imageUrlForKey, s3Client, s3Config, type S3Config } from "../api/_lib/s3.js";
import { buildInventory, type Entry, type ProductRef } from "./images/inventory.js";

/**
 * Migra las fotos de public/catalog al bucket privado y apunta cada producto a su imagen.
 *   npm run migrate-images            simulación: solo inventario y validaciones
 *   npm run migrate-images -- --apply sube, verifica y actualiza Firestore (solo imageUrl)
 * Es idempotente y reanudable: lo ya subido y verificado se omite. Nunca borra ni pisa objetos.
 */
const apply = process.argv.includes("--apply");
const db = adminDb();
const snapshot = await db.collection("products").get();
const products: ProductRef[] = snapshot.docs.map((doc) => ({
  id: doc.id, name: String(doc.get("name")), imageUrl: String(doc.get("imageUrl") ?? ""),
}));

const { pending, migrated, problems } = buildInventory(products);
console.log(`Productos: ${products.length} · ya migrados: ${migrated.length} · por migrar: ${pending.length} · problemas: ${problems.length}`);
problems.forEach((problem) => console.log(`  PROBLEMA ${problem}`));
if (problems.length) throw new Error("Corregí los problemas del inventario antes de continuar.");

if (!apply) {
  const kb = Math.round(pending.reduce((sum, entry) => sum + entry.bytes.length, 0) / 1024);
  console.log(`Simulación: se subirían ${pending.length} archivos (${kb} KB). Nada se modificó. Usá --apply para ejecutar.`);
  process.exit(0);
}

const config = s3Config();
if (!config) throw new Error("Faltan AWS_REGION, AWS_S3_BUCKET, AWS_ACCESS_KEY_ID o AWS_SECRET_ACCESS_KEY.");
const client = s3Client(config);

async function exists(entry: Entry, { bucket }: S3Config): Promise<boolean> {
  try {
    const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: entry.key }));
    return head.Metadata?.sha256 === entry.sha256;
  } catch (error) {
    if ((error as { name?: string }).name === "NotFound") return false;
    throw error;
  }
}

async function upload(entry: Entry, { bucket }: S3Config, s3: S3Client) {
  await s3.send(new PutObjectCommand({
    Bucket: bucket, Key: entry.key, Body: entry.bytes, ContentType: "image/jpeg", IfNoneMatch: "*",
    Metadata: { sha256: entry.sha256, product: entry.productId },
  }));
}

/** Descarga lo subido y compara el hash: solo así se considera listo. */
async function verify(entry: Entry, { bucket }: S3Config): Promise<boolean> {
  const { Body } = await client.send(new GetObjectCommand({ Bucket: bucket, Key: entry.key }));
  const remote = new Uint8Array(await Body!.transformToByteArray());
  return createHash("sha256").update(remote).digest("hex") === entry.sha256;
}

let uploaded = 0, skipped = 0, updated = 0;
const failures: string[] = [];
for (const entry of pending) {
  try {
    if (await exists(entry, config)) skipped++;
    else { await upload(entry, config, client); uploaded++; }
    if (!(await verify(entry, config))) throw new Error("el archivo en S3 no coincide con el local");
    await db.doc(`products/${entry.productId}`).update({ imageUrl: imageUrlForKey(entry.key) });
    updated++;
  } catch (error) {
    failures.push(`${entry.productId}: ${(error as { name?: string; message?: string }).name ?? (error as Error).message}`);
  }
}
console.log(`Subidas: ${uploaded} · ya estaban: ${skipped} · referencias actualizadas: ${updated} · fallidas: ${failures.length}`);
failures.forEach((failure) => console.log(`  FALLÓ ${failure}`));
if (failures.length) { console.log("Volvé a ejecutar el comando: retoma desde donde quedó."); process.exitCode = 1; }
