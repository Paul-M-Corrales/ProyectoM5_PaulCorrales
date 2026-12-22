import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { errorResponse, HttpError } from "./http.js";
import { isProductKey, s3Client, s3Config } from "./s3.js";

/** La URL firmada dura más que la copia en caché del redirect (30 min): nunca se sirve una vencida. */
const SIGNED_URL_SECONDS = 6 * 60 * 60;
const REDIRECT_CACHE = "public, max-age=1800, s-maxage=1800";

/** Catálogo público: cualquiera puede ver una imagen de producto, pero el bucket sigue privado. */
export async function imageRedirect(request: Request): Promise<Response> {
  try {
    const key = new URL(request.url).searchParams.get("key");
    if (!isProductKey(key)) throw new HttpError(400, "Imagen inválida.");
    const config = s3Config();
    if (!config) throw new HttpError(503, "Las imágenes todavía no están configuradas.");
    const location = await getSignedUrl(
      s3Client(config),
      new GetObjectCommand({ Bucket: config.bucket, Key: key, ResponseCacheControl: "public, max-age=86400" }),
      { expiresIn: SIGNED_URL_SECONDS },
    );
    return new Response(null, { status: 302, headers: { Location: location, "Cache-Control": REDIRECT_CACHE } });
  } catch (error) {
    return errorResponse(error);
  }
}
