import { S3Client } from "@aws-sdk/client-s3";

/** Prefijo del bucket donde viven las imágenes de productos. */
export const PRODUCT_PREFIX = "products/";

export interface S3Config { region: string; bucket: string }

/**
 * Indica un entorno de pruebas o de emuladores. Ahí S3 queda deshabilitado: la autenticación y Firestore son
 * simulados, pero el bucket sería el real, así que una prueba podría escribir en producción.
 * Producción nunca define estas variables (Vercel no tiene emuladores).
 */
export function isEmulatorEnv(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.FIRESTORE_EMULATOR_HOST || env.FIREBASE_AUTH_EMULATOR_HOST) || env.VITE_USE_EMULATORS === "true";
}

/**
 * Lee la configuración del servidor; null si falta algo o si hay emuladores activos (las credenciales las toma
 * el SDK del entorno). Sin configuración, la subida responde 503 y la lectura de imágenes no firma nada.
 */
export function s3Config(env: NodeJS.ProcessEnv = process.env): S3Config | null {
  if (isEmulatorEnv(env)) return null;
  const { AWS_REGION: region, AWS_S3_BUCKET: bucket, AWS_ACCESS_KEY_ID: id, AWS_SECRET_ACCESS_KEY: secret } = env;
  return region && bucket && id && secret ? { region, bucket } : null;
}

export const s3Client = ({ region }: S3Config) => new S3Client({ region, requestChecksumCalculation: "WHEN_REQUIRED" });

/**
 * Zona de paso: S3 recibe aquí el POST prefirmado. La firma sigue vigente unos segundos y permite volver a escribir esa
 * clave, así que nada de esta zona se sirve ni se guarda en un producto: `confirmUpload` copia lo verificado a una clave
 * definitiva que nunca se firma. `isProductKey` no acepta estas claves (no admite «/» dentro del nombre).
 */
export const STAGING_PREFIX = `${PRODUCT_PREFIX}uploads/`;
const STAGING_KEY = /^products\/uploads\/([0-9a-f-]{36})\.(jpg|png|webp)$/;

/** Identificador de una clave de la zona de paso; null si no lo es. */
export const stagingId = (key: unknown): string | null => (typeof key === "string" ? STAGING_KEY.exec(key)?.[1] ?? null : null);

const PRODUCT_KEY = /^products\/[A-Za-z0-9_-]{1,100}\.(jpg|png|webp)$/;

export const isProductKey = (key: unknown): key is string => typeof key === "string" && PRODUCT_KEY.test(key);

/** Referencia que se guarda en Firestore: estable y sin vencimiento. El servidor la resuelve a una URL firmada al pedirla. */
export const imageUrlForKey = (key: string) => `/api/image?key=${encodeURIComponent(key)}`;

/** Inversa de imageUrlForKey; null si la URL no apunta a una imagen de S3. */
export function keyFromImageUrl(imageUrl: string): string | null {
  if (!imageUrl.startsWith("/api/image?")) return null;
  const key = new URLSearchParams(imageUrl.split("?")[1]).get("key");
  return isProductKey(key) ? key : null;
}
