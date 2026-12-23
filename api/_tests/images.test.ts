// @vitest-environment node
import { GET as image } from "../image.js";
import { fakeDb } from "./fakeDb.js";
import { configure } from "./uploadHelpers.js";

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

afterEach(() => vi.unstubAllEnvs());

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
