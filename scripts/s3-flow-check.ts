import { CopyObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { presignUpload } from "../api/_lib/uploadImage.js";
import { STAGING_PREFIX, isEmulatorEnv, s3Client, s3Config } from "../api/_lib/s3.js";
import { MAX_IMAGE_BYTES } from "../src/utils/validation.js";

/**
 * Prueba controlada del flujo de subida contra el S3 REAL. Es la única herramienta de este repositorio que escribe en
 * el bucket a propósito, por eso exige --confirmar-escritura. No toca Firestore ni ningún producto y no borra nada:
 * deja como máximo 2 objetos de ~70 bytes (uno en la zona de paso y su copia con nombre «verificacion-…»).
 * Antes hay que aplicar CORS al bucket (docs/configuracion.md). No imprime credenciales ni firmas.
 */
const ORIGIN = "https://proyecto-m5-paul-corrales.vercel.app";
const PNG = Uint8Array.from(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64"));
const confirmed = process.argv.includes("--confirmar-escritura");

if (isEmulatorEnv()) throw new Error("Hay variables de emulador: este script solo corre contra S3 real, en una terminal sin ellas.");
const config = s3Config();
if (!config) throw new Error("Faltan AWS_REGION, AWS_S3_BUCKET, AWS_ACCESS_KEY_ID o AWS_SECRET_ACCESS_KEY.");
console.log(`Bucket ${config.bucket} (${config.region}). Origen simulado: ${ORIGIN}`);
if (!confirmed) {
  console.log("Modo de vista previa: no se escribió nada. Pasos que se ejecutarían: preflight CORS, POST válido, lectura, copia condicionada,");
  console.log("reescritura con la firma vigente (la copia debe quedar intacta), POST de más de 2 MB y POST con tipo distinto (ambos deben fallar).");
  console.log("Para ejecutarlo de verdad: npm run s3-flow-check -- --confirmar-escritura");
  process.exit(0);
}

const s3 = s3Client(config);
const results: [string, boolean, string][] = [];
const check = (name: string, ok: boolean, detail: string) => { results.push([name, ok, detail]); console.log(`${ok ? "OK   " : "FALLA"} ${name}: ${detail}`); };

const id = randomUUID();
const stagingKey = `${STAGING_PREFIX}${id}.png`;
const finalKey = `products/verificacion-${id}.png`;

const preflight = async (origin: string) => fetch(`https://${config.bucket}.s3.${config.region}.amazonaws.com/`, {
  method: "OPTIONS",
  headers: { Origin: origin, "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type" },
});
const post = async (key: string, type: string, bytes: Uint8Array) => {
  const signed = await presignUpload(config, key, type);
  const form = new FormData();
  Object.entries(signed.fields).forEach(([name, value]) => form.append(name, value));
  form.append("file", new Blob([bytes as BlobPart], { type }), "verificacion");
  return fetch(signed.url, { method: "POST", body: form });
};
const errorCode = async (response: Response) => /<Code>([^<]+)<\/Code>/.exec(await response.text())?.[1] ?? "sin código";
const head = (key: string) => s3.send(new GetObjectCommand({ Bucket: config.bucket, Key: key, Range: "bytes=0-31" }));

const allowed = await preflight(ORIGIN);
check("CORS: el origen de producción puede hacer POST", allowed.status === 200 && allowed.headers.get("access-control-allow-origin") === ORIGIN,
  `HTTP ${allowed.status}, allow-origin ${allowed.headers.get("access-control-allow-origin") ?? "ausente"}`);
const foreign = await preflight("https://otro-sitio.example");
check("CORS: otro origen queda fuera", foreign.status === 403 || !foreign.headers.get("access-control-allow-origin"), `HTTP ${foreign.status}`);

const valid = await post(stagingKey, "image/png", PNG);
check("POST prefirmado válido", valid.status === 204, `HTTP ${valid.status}${valid.status === 204 ? "" : ` ${await errorCode(valid)}`}`);
if (valid.status === 204) {
  const first = await head(stagingKey);
  check("lectura de la cabecera (GetObject con Range)", first.ContentType === "image/png" && Boolean(first.ETag), `tipo ${first.ContentType}, ${first.ContentRange}`);
  const wrongEtag = await s3.send(new CopyObjectCommand({ Bucket: config.bucket, Key: finalKey, CopySource: `${config.bucket}/${stagingKey}`, CopySourceIfMatch: '"0"' }))
    .then(() => "copió", (error: { name?: string }) => error.name ?? "error");
  check("la copia con un ETag distinto se rechaza", wrongEtag === "PreconditionFailed", wrongEtag);
  await s3.send(new CopyObjectCommand({ Bucket: config.bucket, Key: finalKey, CopySource: `${config.bucket}/${stagingKey}`, CopySourceIfMatch: first.ETag }));
  const copy = await head(finalKey);
  check("copia a la clave definitiva (PutObject + GetObject sobre products/*)", copy.ContentType === "image/png", `${copy.ContentRange}`);

  const again = await post(stagingKey, "image/png", Uint8Array.from([...PNG, 0]));
  const changed = await head(stagingKey);
  check("la firma vigente permite reescribir la zona de paso (riesgo conocido)", again.status === 204 && changed.ETag !== first.ETag, `HTTP ${again.status}`);
  const after = await head(finalKey);
  check("la copia definitiva NO cambió", after.ETag === copy.ETag, `ETag ${after.ETag === copy.ETag ? "igual" : "distinto"}`);
}

const big = await post(`${STAGING_PREFIX}${randomUUID()}.png`, "image/png", new Uint8Array(MAX_IMAGE_BYTES + 1));
check("más de 2 MB lo rechaza S3", big.status === 400, `HTTP ${big.status} ${await errorCode(big)}`);
const signedPng = await presignUpload(config, `${STAGING_PREFIX}${randomUUID()}.png`, "image/png");
const form = new FormData();
Object.entries({ ...signedPng.fields, "Content-Type": "text/html" }).forEach(([name, value]) => form.append(name, value));
form.append("file", new Blob([PNG as BlobPart]), "verificacion");
const wrongType = await fetch(signedPng.url, { method: "POST", body: form });
check("un tipo distinto del firmado lo rechaza S3", wrongType.status === 403, `HTTP ${wrongType.status} ${await errorCode(wrongType)}`);

console.log(`\n${results.filter(([, ok]) => ok).length}/${results.length} comprobaciones correctas.`);
console.log(`Objetos que quedan (no se borra nada): ${stagingKey} y ${finalKey}`);
process.exitCode = results.every(([, ok]) => ok) ? 0 : 1;
