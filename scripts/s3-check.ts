import { HeadBucketCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { PRODUCT_PREFIX, s3Client, s3Config } from "../api/_lib/s3.js";

/** Comprobación de solo lectura: configuración, acceso al bucket y permisos de listado. No imprime secretos. */
const config = s3Config();
if (!config) throw new Error("Faltan AWS_REGION, AWS_S3_BUCKET, AWS_ACCESS_KEY_ID o AWS_SECRET_ACCESS_KEY.");
console.log(`Región: ${config.region} · Bucket: ${config.bucket}`);

const client = s3Client(config);
const attempt = async (label: string, run: () => Promise<string>) => {
  try { console.log(`OK    ${label}: ${await run()}`); }
  catch (error) { console.log(`FALLA ${label}: ${(error as { name?: string }).name ?? "error"}`); }
};

await attempt("HeadBucket (existe y es accesible)", async () => {
  const head = await client.send(new HeadBucketCommand({ Bucket: config.bucket }));
  return `región real ${head.BucketRegion ?? "?"}`;
});
await attempt(`ListObjectsV2 ${PRODUCT_PREFIX}`, async () => {
  const list = await client.send(new ListObjectsV2Command({ Bucket: config.bucket, Prefix: PRODUCT_PREFIX, MaxKeys: 1000 }));
  return `${list.KeyCount ?? 0} objeto(s)`;
});
