import { CopyObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { MAX_IMAGE_BYTES } from "../../src/utils/validation.js";
import { sniffImageType } from "../../src/utils/image-sniff.js";
import { adminDb } from "./admin.js";
import { HttpError, type Caller } from "./http.js";
import { imageUrlForKey, s3Client, s3Config, stagingId } from "./s3.js";

const SNIFF_BYTES = 32;

/** Tamaño total del objeto según `Content-Range: bytes 0-31/12345`. */
const totalSize = (contentRange: string | undefined) => Number(/\/(\d+)$/.exec(contentRange ?? "")?.[1] ?? NaN);

/**
 * Paso 2 de la subida. El objeto llegó a la zona de paso, donde la firma del POST todavía podría reescribirlo.
 * Por eso el servidor (1) lee su cabecera y comprueba tamaño, tipo declarado y bytes reales, (2) copia exactamente
 * esa versión (condicionada a su ETag) a una clave definitiva que nunca se firmó, y (3) devuelve la referencia a la
 * definitiva, estable y sin vencimiento. Lo que se escriba después en la zona de paso ya no afecta a la imagen.
 * Es idempotente. Los objetos rechazados o abandonados quedan en el bucket (esta aplicación nunca borra objetos),
 * sin referencia desde ningún producto.
 */
export async function confirmUpload(caller: Caller, body: unknown) {
  if (!caller.isAdmin) throw new HttpError(403, "Solo un administrador puede subir imágenes.");
  const config = s3Config();
  if (!config) throw new HttpError(503, "La carga de imágenes todavía no está configurada.");

  const key = (body as { key?: unknown } | null)?.key;
  const id = stagingId(key);
  if (!id || typeof key !== "string") throw new HttpError(400, "Imagen inválida.");
  const claimRef = adminDb().doc(`uploads/${id}`);
  const claim = (await claimRef.get()).data();
  // Misma respuesta para «no existe» y «es de otro administrador»: no se revela qué cargas hay.
  if (!claim || claim.uid !== caller.uid || claim.key !== key) throw new HttpError(404, "No encontramos esa carga.");
  if (claim.status === "ready") return { imageUrl: imageUrlForKey(String(claim.finalKey)) };
  if (claim.status === "rejected") throw new HttpError(409, "Esa imagen fue rechazada. Subí otra.");

  const s3 = s3Client(config);
  let head;
  try {
    head = await s3.send(new GetObjectCommand({ Bucket: config.bucket, Key: key, Range: `bytes=0-${SNIFF_BYTES - 1}` }));
  } catch (error) {
    const name = (error as { name?: string }).name;
    if (name === "NoSuchKey") throw new HttpError(409, "La imagen todavía no llegó al almacenamiento. Probá de nuevo.");
    if (name === "InvalidRange") return reject(claimRef, "El archivo subido está vacío.");
    console.error("S3 GetObject", name);
    throw new HttpError(502, "No pudimos verificar la imagen. Probá de nuevo.");
  }
  const bytes = (await head.Body?.transformToByteArray()) ?? new Uint8Array();
  const size = totalSize(head.ContentRange);
  if (!Number.isInteger(size) || size < 1 || size > MAX_IMAGE_BYTES) return reject(claimRef, "La imagen debe pesar hasta 2 MB.");
  if (head.ContentType !== claim.contentType || sniffImageType(bytes) !== claim.contentType) {
    return reject(claimRef, "El contenido del archivo no es una imagen válida.");
  }
  if (!head.ETag) throw new HttpError(502, "No pudimos verificar la imagen. Probá de nuevo.");

  try {
    // CopySourceIfMatch: se copia solo la versión que se acaba de verificar; si cambió en el medio, S3 responde 412.
    await s3.send(new CopyObjectCommand({
      Bucket: config.bucket,
      Key: String(claim.finalKey),
      CopySource: `${config.bucket}/${key}`,
      CopySourceIfMatch: head.ETag,
    }));
  } catch (error) {
    const name = (error as { name?: string }).name;
    if (name === "PreconditionFailed") return reject(claimRef, "El archivo cambió mientras se verificaba. Subí otra imagen.");
    console.error("S3 CopyObject", name);
    throw new HttpError(502, "No pudimos guardar la imagen. Probá de nuevo.");
  }
  await claimRef.set({ ...claim, status: "ready", size, etag: head.ETag, confirmedAt: new Date() });
  return { imageUrl: imageUrlForKey(String(claim.finalKey)) };
}

async function reject(claimRef: ReturnType<ReturnType<typeof adminDb>["doc"]>, message: string): Promise<never> {
  const claim = (await claimRef.get()).data();
  await claimRef.set({ ...claim, status: "rejected", rejectedAt: new Date() });
  throw new HttpError(400, message);
}
