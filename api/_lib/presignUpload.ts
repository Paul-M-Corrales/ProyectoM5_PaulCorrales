import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import { IMAGE_TYPES, imageError } from "../../src/utils/validation.js";
import { HttpError, type Caller } from "./http.js";

export async function presignUpload(caller: Caller, body: unknown) {
  if (!caller.isAdmin) throw new HttpError(403, "Solo un administrador puede subir imágenes.");
  const { contentType, size } = (body ?? {}) as { contentType?: unknown; size?: unknown };
  if (typeof contentType !== "string" || typeof size !== "number") throw new HttpError(400, "Archivo inválido.");
  const invalid = imageError(contentType, size);
  if (invalid) throw new HttpError(400, invalid);

  const { AWS_REGION: region, S3_BUCKET: bucket } = process.env;
  if (!region || !bucket) throw new HttpError(503, "La carga de imágenes todavía no está configurada.");
  const key = `products/${randomUUID()}.${IMAGE_TYPES[contentType]}`;
  const client = new S3Client({ region, requestChecksumCalculation: "WHEN_REQUIRED" });
  // Tipo y tamaño quedan firmados: S3 rechaza un archivo distinto al declarado.
  const uploadUrl = await getSignedUrl(
    client,
    new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType, ContentLength: size }),
    { expiresIn: 60, signableHeaders: new Set(["content-type", "content-length"]) },
  );
  return { uploadUrl, publicUrl: `https://${bucket}.s3.${region}.amazonaws.com/${key}` };
}
