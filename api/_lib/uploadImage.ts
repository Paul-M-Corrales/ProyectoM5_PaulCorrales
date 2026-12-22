import { PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { IMAGE_TYPES, imageError } from "../../src/utils/validation.js";
import { sniffImageType } from "../../src/utils/image-sniff.js";
import { HttpError, type Caller } from "./http.js";
import { PRODUCT_PREFIX, imageUrlForKey, s3Client, s3Config } from "./s3.js";

/** Recibe la imagen cruda (cuerpo de la solicitud), la valida y la guarda en el bucket privado. */
export async function uploadImage(caller: Caller, request: Request) {
  if (!caller.isAdmin) throw new HttpError(403, "Solo un administrador puede subir imágenes.");
  const config = s3Config();
  if (!config) throw new HttpError(503, "La carga de imágenes todavía no está configurada.");

  const declared = (request.headers.get("content-type") ?? "").split(";")[0]!.trim();
  const bytes = new Uint8Array(await request.arrayBuffer());
  const invalid = imageError(declared, bytes.length);
  if (invalid) throw new HttpError(400, invalid);
  // El tipo declarado lo puede mentir el cliente: se comprueba contra los bytes reales.
  if (sniffImageType(bytes) !== declared) throw new HttpError(400, "El contenido del archivo no es una imagen válida.");

  const key = `${PRODUCT_PREFIX}${randomUUID()}.${IMAGE_TYPES[declared]}`;
  try {
    // IfNoneMatch: nunca pisa un objeto existente.
    await s3Client(config).send(new PutObjectCommand({
      Bucket: config.bucket, Key: key, Body: bytes, ContentType: declared, ContentLength: bytes.length, IfNoneMatch: "*",
    }));
  } catch (error) {
    console.error("S3 PutObject", (error as { name?: string }).name);
    throw new HttpError(502, "No pudimos guardar la imagen. Probá de nuevo.");
  }
  return { imageUrl: imageUrlForKey(key) };
}
