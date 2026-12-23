// @vitest-environment node
import { docs, fakeDb } from "./fakeDb.js";
import { JPG, MB2, PNG, call, configure, s3Object } from "./uploadHelpers.js";
import { confirm, upload } from "./uploadRoutes.js";

const send = vi.fn<(command: unknown) => Promise<object>>(async () => ({}));
vi.mock("../_lib/admin.js", () => ({
  adminDb: () => fakeDb,
  adminAuth: () => ({ verifyIdToken: async (token: string) => ({ uid: token, email: `${token}@test.dev` }) }),
}));
// Cliente real (para firmar sin red); solo se reemplaza el envío de comandos.
vi.mock("@aws-sdk/client-s3", async (original) => {
  const sdk = await original<typeof import("@aws-sdk/client-s3")>();
  return { ...sdk, S3Client: class extends sdk.S3Client { override send = send as never; } };
});

const presign = (contentType = "image/png", size = 100, token: string | null = "jefe") => call(upload, { contentType, size }, token);

beforeEach(() => {
  send.mockReset();
  send.mockResolvedValue({});
  docs.clear();
  docs.set("users/u1", { role: "customer" });
  docs.set("users/jefe", { role: "admin" });
  docs.set("users/otro", { role: "admin" });
});
afterEach(() => vi.unstubAllEnvs());

describe("api/upload (autorización de subida)", () => {
  it("rechaza sin sesión y a un customer, sin generar autorizaciones", async () => {
    configure();
    expect((await presign("image/png", 10, null)).status).toBe(401);
    expect((await presign("image/png", 10, "u1")).status).toBe(403);
    expect([...docs.keys()].filter((k) => k.startsWith("uploads/"))).toHaveLength(0);
  });

  it("avisa si S3 no está configurado", async () => {
    expect((await presign()).status).toBe(503);
  });

  it("valida tipo y tamaño antes de firmar", async () => {
    configure();
    expect((await presign("image/svg+xml")).status).toBe(400);
    expect((await presign("image/png", 0)).status).toBe(400);
    expect((await presign("image/png", MB2 + 1)).status).toBe(400);
    expect((await call(upload, { contentType: "image/png" })).status).toBe(400);
    expect((await call(upload, null)).status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it("devuelve un POST prefirmado de corta vida con las restricciones de clave, tipo y tamaño", async () => {
    configure();
    const { status, body } = await presign("image/webp", 5000);
    expect(status).toBe(200);
    expect(body.url).toBe("https://bucket-de-prueba.s3.us-east-2.amazonaws.com/");
    expect(body.key).toMatch(/^products\/uploads\/[0-9a-f-]{36}\.webp$/); // zona de paso, no la clave definitiva
    expect(body.expiresIn).toBe(60);
    expect(body.fields).toMatchObject({ key: body.key, "Content-Type": "image/webp", "X-Amz-Algorithm": "AWS4-HMAC-SHA256" });
    expect(JSON.stringify(body)).not.toContain("secreto-de-prueba");

    const policy = JSON.parse(Buffer.from(body.fields.Policy, "base64").toString());
    expect(policy.conditions).toEqual(expect.arrayContaining([
      ["content-length-range", 1, MB2],
      ["eq", "$Content-Type", "image/webp"],
      { bucket: "bucket-de-prueba" },
      { key: body.key },
    ]));
    expect(new Date(policy.expiration).getTime() - Date.now()).toBeLessThanOrEqual(61_000);
    expect(send).not.toHaveBeenCalled(); // el servidor no recibe ni envía la imagen
  });

  it("genera claves distintas y reserva cada autorización para quien la pidió", async () => {
    configure();
    const first = (await presign()).body;
    const second = (await presign()).body;
    expect(first.key).not.toBe(second.key);
    const id = first.key.slice("products/uploads/".length).replace(/\.png$/, "");
    const claim = docs.get(`uploads/${id}`);
    expect(claim).toMatchObject({ uid: "jefe", key: first.key, finalKey: `products/${id}.png`, contentType: "image/png", status: "pending" });
  });
});

describe("api/upload-confirm (verificación del objeto subido)", () => {
  const issue = async (type = "image/png") => String((await presign(type)).body.key);
  const confirmKey = (key: string, token: string | null = "jefe") => call(confirm, { key }, token);

  it("rechaza sin sesión, a un customer y a otro administrador", async () => {
    configure();
    const key = await issue();
    expect((await confirmKey(key, null)).status).toBe(401);
    expect((await confirmKey(key, "u1")).status).toBe(403);
    expect((await confirmKey(key, "otro")).status).toBe(404);
    expect(send).not.toHaveBeenCalled();
  });

  it("rechaza claves inválidas o que nunca se autorizaron", async () => {
    configure();
    for (const key of ["", "../x.png", "products/../x.png", "products/a.gif", "products/a.png", 5]) expect((await confirmKey(key as string)).status).toBe(400);
    expect((await confirmKey("products/uploads/00000000-0000-0000-0000-000000000000.png")).status).toBe(404);
  });

  it("acepta una imagen real, la marca lista y devuelve una referencia estable", async () => {
    configure();
    const key = await issue();
    send.mockResolvedValueOnce(s3Object(PNG));
    const { status, body } = await confirmKey(key);
    expect(status).toBe(200);
    const finalKey = key.replace("products/uploads/", "products/");
    expect(body.imageUrl).toBe(`/api/image?key=${encodeURIComponent(finalKey)}`);
    expect(body.imageUrl).not.toContain("X-Amz");
    const command = send.mock.calls[0]![0] as { input: Record<string, unknown> };
    expect(command.input).toMatchObject({ Bucket: "bucket-de-prueba", Key: key, Range: "bytes=0-31" });
    // Se copia la versión verificada (por su ETag) a la clave definitiva, que nunca se firmó.
    const copy = send.mock.calls[1]![0] as { input: Record<string, unknown> };
    expect(copy.input).toMatchObject({ Bucket: "bucket-de-prueba", Key: finalKey, CopySource: `bucket-de-prueba/${key}`, CopySourceIfMatch: '"etag-de-prueba"' });
    expect([...docs.values()].find((d) => d.key === key)).toMatchObject({ status: "ready", size: PNG.length, finalKey });
  });

  it("es idempotente: confirmar de nuevo no vuelve a leer S3", async () => {
    configure();
    const key = await issue();
    send.mockResolvedValueOnce(s3Object(PNG));
    const first = await confirmKey(key);
    const second = await confirmKey(key);
    expect(second).toEqual(first);
    expect(send).toHaveBeenCalledTimes(2); // lectura + copia, solo la primera vez
  });

  it.each([
    ["contenido que no es una imagen", s3Object(new TextEncoder().encode("<script>alert(1)</script>")), "contenido"],
    ["tipo real distinto del declarado", s3Object(JPG), "contenido"],
    ["tipo guardado distinto del autorizado", s3Object(PNG, { type: "text/html" }), "contenido"],
    ["tamaño por encima de 2 MB", s3Object(PNG, { total: MB2 + 1 }), "2 MB"],
  ])("rechaza %s y no permite reutilizar la carga", async (_name, object, message) => {
    configure();
    const key = await issue();
    send.mockResolvedValueOnce(object);
    const { status, body } = await confirmKey(key);
    expect(status).toBe(400);
    expect(body.error).toContain(message);
    expect([...docs.values()].find((d) => d.key === key)?.status).toBe("rejected");
    expect((await confirmKey(key)).status).toBe(409);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("rechaza un objeto vacío", async () => {
    configure();
    const key = await issue();
    send.mockRejectedValueOnce(Object.assign(new Error("x"), { name: "InvalidRange" }));
    expect((await confirmKey(key)).status).toBe(400);
  });

  it("si el archivo todavía no llegó permite reintentar", async () => {
    configure();
    const key = await issue();
    send.mockRejectedValueOnce(Object.assign(new Error("x"), { name: "NoSuchKey" }));
    expect((await confirmKey(key)).status).toBe(409);
    send.mockResolvedValueOnce(s3Object(PNG));
    expect((await confirmKey(key)).status).toBe(200);
  });

  it("traduce un fallo de S3 sin filtrar detalles", async () => {
    configure();
    const key = await issue();
    send.mockRejectedValueOnce(Object.assign(new Error("AccessDenied: arn:aws:..."), { name: "AccessDenied" }));
    const { status, body } = await confirmKey(key);
    expect(status).toBe(502);
    expect(JSON.stringify(body)).not.toContain("arn:");
  });
});

