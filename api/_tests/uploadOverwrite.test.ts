// @vitest-environment node
// Regresión: una firma POST vigente permite reescribir la clave autorizada. Una imagen ya validada no debe poder cambiar.
import { CopyObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { docs, fakeDb } from "./fakeDb.js";
import { JPG, PNG, call, configure } from "./uploadHelpers.js";
import { confirm, upload } from "./uploadRoutes.js";

type Stored = { bytes: Uint8Array; type: string; etag: string };
const bucket = new Map<string, Stored>();
let writes = 0;
/** Lo que haría el navegador (o alguien con la firma todavía vigente): escribir en S3 con el POST prefirmado. */
const postToS3 = (key: string, bytes: Uint8Array, type = "image/png") => void bucket.set(key, { bytes, type, etag: `"v${++writes}"` });

/** S3 en memoria: lectura con Range y copia condicionada por ETag (412 si el origen cambió). */
const send = vi.fn(async (command: unknown) => {
  if (command instanceof GetObjectCommand) {
    const object = bucket.get(command.input.Key!);
    if (!object) throw Object.assign(new Error("x"), { name: "NoSuchKey" });
    const bytes = object.bytes.slice(0, 32);
    return { Body: { transformToByteArray: async () => bytes }, ContentType: object.type, ETag: object.etag, ContentRange: `bytes 0-${bytes.length - 1}/${object.bytes.length}` };
  }
  if (command instanceof CopyObjectCommand) {
    const source = bucket.get(command.input.CopySource!.split("/").slice(1).join("/"));
    if (!source) throw Object.assign(new Error("x"), { name: "NoSuchKey" });
    if (source.etag !== command.input.CopySourceIfMatch) throw Object.assign(new Error("x"), { name: "PreconditionFailed" });
    bucket.set(command.input.Key!, { ...source });
    return {};
  }
  throw new Error("comando inesperado");
});
vi.mock("../_lib/admin.js", () => ({
  adminDb: () => fakeDb,
  adminAuth: () => ({ verifyIdToken: async (token: string) => ({ uid: token, email: `${token}@test.dev` }) }),
}));
vi.mock("@aws-sdk/client-s3", async (original) => {
  const sdk = await original<typeof import("@aws-sdk/client-s3")>();
  return { ...sdk, S3Client: class extends sdk.S3Client { override send = send as never; } };
});

const HTML = new TextEncoder().encode("<script>alert(1)</script>");
const issue = async () => (await call(upload, { contentType: "image/png", size: PNG.length })).body;
const finalOf = (key: string) => key.replace("products/uploads/", "products/");

beforeEach(() => {
  bucket.clear();
  writes = 0;
  send.mockClear();
  docs.clear();
  docs.set("users/jefe", { role: "admin" });
  configure();
});
afterEach(() => vi.unstubAllEnvs());

describe("una imagen validada no se puede modificar con una firma que sigue vigente", () => {
  it("la política autoriza solo la zona de paso, nunca la clave definitiva", async () => {
    const { key, fields } = await issue();
    const policy = JSON.parse(Buffer.from(fields.Policy, "base64").toString());
    expect(policy.conditions).toContainEqual({ key });
    expect(key.startsWith("products/uploads/")).toBe(true);
    expect(JSON.stringify(policy)).not.toContain(finalOf(key));
  });

  it("reescribir la zona de paso después de confirmar no cambia la imagen publicada", async () => {
    const { key } = await issue();
    postToS3(key, PNG);
    const confirmed = await call(confirm, { key });
    expect(confirmed.status).toBe(200);
    const published = bucket.get(finalOf(key))!;
    expect(published.bytes).toEqual(PNG);

    postToS3(key, HTML, "text/html"); // la firma sigue vigente: S3 acepta la reescritura de la zona de paso
    expect(bucket.get(key)!.bytes).toEqual(HTML);
    expect(bucket.get(finalOf(key))).toBe(published); // pero la definitiva sigue intacta
    expect((await call(confirm, { key })).body).toEqual(confirmed.body); // y reconfirmar no la vuelve a tocar
    expect(send).toHaveBeenCalledTimes(2); // una lectura y una copia, nada más
  });

  it("si el archivo cambia entre la verificación y la copia, no se publica nada", async () => {
    const { key } = await issue();
    postToS3(key, PNG);
    send.mockImplementationOnce(async (command: unknown) => {
      const reply = await send.getMockImplementation()!(command); // lectura normal de la versión válida
      postToS3(key, JPG, "image/jpeg"); // reescritura justo después de verificar
      return reply;
    });
    const result = await call(confirm, { key });
    expect(result.status).toBe(400);
    expect(result.body.error).toContain("cambió");
    expect(bucket.has(finalOf(key))).toBe(false);
    expect((await call(confirm, { key })).status).toBe(409);
  });

  it("la clave definitiva nunca se escribe desde la zona de paso sin pasar por la verificación", async () => {
    const { key } = await issue();
    postToS3(key, HTML, "text/html");
    expect((await call(confirm, { key })).status).toBe(400);
    expect(bucket.has(finalOf(key))).toBe(false);
  });
});
