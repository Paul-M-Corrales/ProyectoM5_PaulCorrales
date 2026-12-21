// @vitest-environment node
import { POST as orderStatus } from "../order-status.js";
import { POST as orders } from "../orders.js";
import { POST as presign } from "../presign.js";
import { POST as reviews } from "../reviews.js";
import { docs, fakeDb } from "./fakeDb.js";

vi.mock("firebase-admin/firestore", () => ({
  FieldValue: { increment: (delta: number) => ({ delta }), serverTimestamp: () => "now" },
}));
vi.mock("../_lib/admin.js", () => ({
  adminDb: () => fakeDb,
  adminAuth: () => ({
    verifyIdToken: async (token: string) => {
      if (token === "malo") throw new Error("inválido");
      return { uid: token, email: `${token}@test.dev` };
    },
  }),
}));

type Handler = (request: Request) => Promise<Response>;

async function call(handler: Handler, body: unknown, token: string | null = "u1") {
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
  const response = await handler(new Request("http://x/api", { method: "POST", headers, body: JSON.stringify(body) }));
  return { status: response.status, body: (await response.json()) as Record<string, string> };
}

const shipping = { fullName: "Ana Paz", address: "Calle 1", city: "Salta", postalCode: "4400" };
const order = { idempotencyKey: "clave-de-prueba-01", shipping, items: [{ productId: "p1", quantity: 2 }] };

beforeEach(() => {
  docs.clear();
  docs.set("users/u1", { role: "customer", displayName: "Ana" });
  docs.set("users/jefe", { role: "admin" });
  docs.set("products/p1", { name: "Teclado", price: 1000, stock: 3, active: true, imageUrl: "" });
});

describe("autenticación de api/", () => {
  it.each([null, "malo"])("rechaza el token %s", async (token) => {
    expect((await call(orders, order, token)).status).toBe(401);
  });
});

describe("api/orders", () => {
  it("calcula el total con precios del servidor y descuenta stock una sola vez", async () => {
    docs.set("carts/u1", { lines: [] });
    const tampered = { ...order, total: 1, items: [{ productId: "p1", quantity: 2, price: 1 }] };
    const first = await call(orders, tampered);
    const second = await call(orders, tampered);
    expect(second.body.orderId).toBe(first.body.orderId);
    expect(docs.get(`orders/${first.body.orderId}`)).toMatchObject({ total: 2000, status: "pending", userId: "u1" });
    expect(docs.get("products/p1")?.stock).toBe(1);
    expect(docs.has("carts/u1")).toBe(false);
  });

  it("rechaza falta de stock, productos ocultos y datos inválidos", async () => {
    expect((await call(orders, { ...order, items: [{ productId: "p1", quantity: 9 }] })).status).toBe(409);
    expect((await call(orders, { ...order, items: [{ productId: "no", quantity: 1 }] })).status).toBe(409);
    expect((await call(orders, {})).status).toBe(400);
    expect(docs.get("products/p1")?.stock).toBe(3);
  });
});

describe("api/order-status", () => {
  beforeEach(() => {
    docs.set("orders/o1", { status: "pending", userId: "u1", items: [{ productId: "p1", quantity: 2 }] });
  });

  it("solo para administradores", async () => {
    expect((await call(orderStatus, { orderId: "o1", status: "processing" })).status).toBe(403);
  });

  it("rechaza transiciones inválidas y órdenes inexistentes", async () => {
    expect((await call(orderStatus, { orderId: "o1", status: "completed" }, "jefe")).status).toBe(409);
    expect((await call(orderStatus, { orderId: "nada", status: "processing" }, "jefe")).status).toBe(404);
    expect((await call(orderStatus, { orderId: "o1", status: "paid" }, "jefe")).status).toBe(400);
  });

  it("al cancelar devuelve el stock", async () => {
    await call(orderStatus, { orderId: "o1", status: "cancelled" }, "jefe");
    expect(docs.get("orders/o1")?.status).toBe("cancelled");
    expect(docs.get("products/p1")?.stock).toBe(5);
  });
});

describe("api/reviews", () => {
  const review = { productId: "p1", rating: 4, comment: "Muy cómodo" };

  it("exige una compra completada", async () => {
    expect((await call(reviews, review)).status).toBe(403);
    expect((await call(reviews, { ...review, rating: 6 })).status).toBe(400);
  });

  it("mantiene una opinión por usuario y el promedio correcto", async () => {
    docs.set("orders/o1", { userId: "u1", status: "completed", items: [{ productId: "p1" }] });
    await call(reviews, review);
    await call(reviews, { ...review, rating: 2 });
    expect(docs.get("products/p1")).toMatchObject({ ratingSum: 2, ratingCount: 1 });
    expect(docs.get("reviews/p1_u1")).toMatchObject({ rating: 2, userName: "Ana" });
  });
});

describe("api/presign", () => {
  const file = { contentType: "image/png", size: 2048 };

  it("rechaza clientes y archivos inválidos", async () => {
    expect((await call(presign, file)).status).toBe(403);
    expect((await call(presign, { contentType: "image/svg+xml", size: 10 }, "jefe")).status).toBe(400);
    expect((await call(presign, {}, "jefe")).status).toBe(400);
  });

  it("avisa si S3 no está configurado", async () => {
    vi.stubEnv("S3_BUCKET", "");
    expect((await call(presign, file, "jefe")).status).toBe(503);
  });

  it("firma tipo y tamaño sin exponer credenciales", async () => {
    vi.stubEnv("S3_BUCKET", "bucket-de-prueba");
    vi.stubEnv("AWS_REGION", "us-east-1");
    vi.stubEnv("AWS_ACCESS_KEY_ID", "AKIAPRUEBA");
    vi.stubEnv("AWS_SECRET_ACCESS_KEY", "secreto-de-prueba");
    const { body } = await call(presign, file, "jefe");
    const url = new URL(body.uploadUrl!);
    expect(url.searchParams.get("X-Amz-SignedHeaders")).toContain("content-length");
    expect(url.searchParams.get("X-Amz-SignedHeaders")).toContain("content-type");
    expect(body.uploadUrl).not.toContain("secreto-de-prueba");
    expect(body.uploadUrl).not.toContain("x-amz-checksum");
    expect(body.publicUrl).toMatch(/bucket-de-prueba.*\/products\/.+\.png$/);
  });
});
