// @vitest-environment node
import { GET as image } from "../image.js";
import { POST as upload } from "../upload.js";
import { docs, fakeDb } from "./fakeDb.js";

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

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3, 4]);
const JPG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]);

const post = async (body: Uint8Array, type: string, token: string | null = "jefe") => {
  const headers: Record<string, string> = { "Content-Type": type, ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  const response = await upload(new Request("http://x/api/upload", { method: "POST", headers, body: body as BodyInit }));
  return { status: response.status, body: (await response.json()) as Record<string, string> };
};

const configure = () => {
  vi.stubEnv("AWS_S3_BUCKET", "bucket-de-prueba");
  vi.stubEnv("AWS_REGION", "us-east-2");
  vi.stubEnv("AWS_ACCESS_KEY_ID", "AKIAPRUEBA");
  vi.stubEnv("AWS_SECRET_ACCESS_KEY", "secreto-de-prueba");
};

beforeEach(() => {
  send.mockClear();
  docs.clear();
  docs.set("users/u1", { role: "customer" });
  docs.set("users/jefe", { role: "admin" });
});
afterEach(() => vi.unstubAllEnvs());

describe("api/upload", () => {
  it("rechaza sin sesión y a un customer, sin llegar a S3", async () => {
    configure();
    expect((await post(PNG, "image/png", null)).status).toBe(401);
    expect((await post(PNG, "image/png", "u1")).status).toBe(403);
    expect(send).not.toHaveBeenCalled();
  });

  it("avisa si S3 no está configurado", async () => {
    expect((await post(PNG, "image/png")).status).toBe(503);
  });

  it("valida tipo, tamaño y contenido real", async () => {
    configure();
    expect((await post(PNG, "image/svg+xml")).status).toBe(400);
    expect((await post(new Uint8Array(0), "image/png")).status).toBe(400);
    expect((await post(new Uint8Array(2 * 1024 * 1024 + 1), "image/png")).status).toBe(400);
    const spoofed = await post(new TextEncoder().encode("<script>alert(1)</script>"), "image/png");
    expect(spoofed).toMatchObject({ status: 400, body: { error: expect.stringContaining("contenido") } });
    expect((await post(JPG, "image/png")).status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });

  it("guarda la imagen sin pisar objetos y devuelve una referencia estable", async () => {
    configure();
    const { status, body } = await post(PNG, "image/png");
    expect(status).toBe(200);
    expect(body.imageUrl).toMatch(/^\/api\/image\?key=products%2F[\w-]+\.png$/);
    expect(body.imageUrl).not.toContain("X-Amz");
    const command = send.mock.calls[0]![0] as { input: Record<string, unknown> };
    expect(command.input).toMatchObject({ Bucket: "bucket-de-prueba", ContentType: "image/png", IfNoneMatch: "*" });
    expect(String(command.input.Key)).toMatch(/^products\/.+\.png$/);
  });

  it("traduce un fallo de S3 sin filtrar detalles", async () => {
    configure();
    send.mockRejectedValueOnce(Object.assign(new Error("AccessDenied: arn:aws:..."), { name: "AccessDenied" }));
    const { status, body } = await post(PNG, "image/png");
    expect(status).toBe(502);
    expect(JSON.stringify(body)).not.toContain("arn:");
  });
});

describe("api/image", () => {
  const get = (key: string) => image(new Request(`http://x/api/image?key=${encodeURIComponent(key)}`));

  it("redirige a una URL de lectura firmada que vence y no expone el secreto", async () => {
    configure();
    const response = await get("products/teclados-01-abc12345.jpg");
    expect(response.status).toBe(302);
    const location = new URL(response.headers.get("location")!);
    expect(location.hostname).toBe("bucket-de-prueba.s3.us-east-2.amazonaws.com");
    expect(location.pathname).toBe("/products/teclados-01-abc12345.jpg");
    expect(Number(location.searchParams.get("X-Amz-Expires"))).toBeGreaterThan(1800);
    expect(location.href).not.toContain("secreto-de-prueba");
    expect(response.headers.get("cache-control")).toContain("max-age=1800");
  });

  it.each(["", "../secreto.png", "products/../x.png", "otra/a.png", "products/a.gif", "products/a/b.png"])(
    "rechaza la clave %j", async (key) => {
      configure();
      expect((await get(key)).status).toBe(400);
    });

  it("avisa si S3 no está configurado", async () => {
    expect((await get("products/a.png")).status).toBe(503);
  });
});
