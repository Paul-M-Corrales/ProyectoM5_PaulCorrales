import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { randomUUID } from "node:crypto";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, imageError } from "../../src/utils/validation.js";
import { adminDb } from "./admin.js";
import { HttpError, type Caller } from "./http.js";
import { PRODUCT_PREFIX, STAGING_PREFIX, s3Client, s3Config, type S3Config } from "./s3.js";

/** Vida de la autorización de subida: el navegador la usa enseguida, así que es corta. */
export const UPLOAD_EXPIRES_SECONDS = 60;

/** POST prefirmado: clave y tipo exactos, de 1 byte a 2 MB, vigente `UPLOAD_EXPIRES_SECONDS`. Lo usan la API y el script de verificación. */
export const presignUpload = (config: S3Config, key: string, contentType: string) =>
  createPresignedPost(s3Client(config), {
    Bucket: config.bucket,
    Key: key,
    Expires: UPLOAD_EXPIRES_SECONDS,
    Fields: { "Content-Type": contentType },
    Conditions: [["content-length-range", 1, MAX_IMAGE_BYTES], ["eq", "$Content-Type", contentType]],
  });

/**
 * Paso 1 de la subida: el servidor verifica al administrador, elige una clave única y devuelve un POST prefirmado.
 * El navegador sube el archivo directo a S3, que aplica las condiciones de la política (clave exacta, tipo exacto y
 * tamaño de 1 byte a 2 MB). El servidor no recibe la imagen; la comprueba y la promueve después en `confirmUpload`.
 */
export async function requestUpload(caller: Caller, body: unknown) {
  if (!caller.isAdmin) throw new HttpError(403, "Solo un administrador puede subir imágenes.");
  const config = s3Config();
  if (!config) throw new HttpError(503, "La carga de imágenes todavía no está configurada.");

  const { contentType, size } = (body ?? {}) as { contentType?: unknown; size?: unknown };
  const invalid = typeof contentType !== "string" || typeof size !== "number" ? "Indicá el tipo y el tamaño de la imagen." : imageError(contentType, size);
  if (invalid || typeof contentType !== "string") throw new HttpError(400, invalid ?? "Solicitud inválida.");

  const id = randomUUID();
  const extension = IMAGE_TYPES[contentType];
  const key = `${STAGING_PREFIX}${id}.${extension}`; // zona de paso: la firma permite reescribirla hasta que vence
  const finalKey = `${PRODUCT_PREFIX}${id}.${extension}`; // nunca se firma: nadie puede escribirla desde el navegador
  let post;
  try {
    post = await presignUpload(config, key, contentType);
  } catch (error) {
    console.error("S3 presigned post", (error as { name?: string }).name);
    throw new HttpError(502, "No pudimos preparar la subida. Probá de nuevo.");
  }
  // Reserva de un solo uso: solo quien pidió la autorización puede confirmarla, y una sola vez.
  await adminDb().doc(`uploads/${id}`).set({ uid: caller.uid, key, finalKey, contentType, status: "pending", createdAt: new Date() });
  return { url: post.url, fields: post.fields, key, expiresIn: UPLOAD_EXPIRES_SECONDS, maxBytes: MAX_IMAGE_BYTES };
}
