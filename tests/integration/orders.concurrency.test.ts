import { createOrder } from "../../api/_lib/createOrder.js";
import { changeStatus } from "../../api/_lib/changeStatus.js";
import { adminDb } from "../../api/_lib/admin.js";
import type { Caller } from "../../api/_lib/http.js";

// Prueba contra el emulador real de Firestore (no contra un doble): las transacciones deben serializar las compras
// simultáneas. Se ejecuta con `npm run test:integration`.
const db = adminDb();
const shipping = { fullName: "Ana Paz", address: "Calle Falsa 123", city: "Salta", postalCode: "4400" };
const caller = (uid: string): Caller => ({ uid, email: `${uid}@t.dev`, name: uid, isAdmin: false });
const admin: Caller = { uid: "jefe", email: "j@t.dev", name: "Jefe", isAdmin: true };
const order = (key: string, quantity = 1) => ({ idempotencyKey: key, shipping, items: [{ productId: "p1", quantity }] });
const stock = async () => (await db.doc("products/p1").get()).get("stock") as number;
const ordersOf = async () => (await db.collection("orders").get()).docs;

beforeEach(async () => {
  for (const collection of ["orders", "products", "carts"]) {
    for (const doc of (await db.collection(collection).get()).docs) await doc.ref.delete();
  }
  await db.doc("products/p1").set({ name: "Mouse", price: 1000, stock: 3, active: true });
});

describe("compras simultáneas (emulador de Firestore)", () => {
  it("con 3 unidades y 8 compradores a la vez se venden exactamente 3 y el stock no baja de cero", async () => {
    const results = await Promise.allSettled(Array.from({ length: 8 }, (_, i) => createOrder(caller(`u${i}`), order(`clave-de-prueba-${i}`))));
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(3);
    expect(results.filter((r) => r.status === "rejected")).toHaveLength(5);
    expect(await stock()).toBe(0);
    expect(await ordersOf()).toHaveLength(3);
  });

  it("repetir la misma clave a la vez crea una sola orden y descuenta una sola vez", async () => {
    const results = await Promise.all(Array.from({ length: 6 }, () => createOrder(caller("u1"), order("clave-repetida-01", 2))));
    expect(new Set(results.map((r) => r.orderId)).size).toBe(1);
    expect(await ordersOf()).toHaveLength(1);
    expect(await stock()).toBe(1);
  });

  it("cancelar devuelve el stock una sola vez aunque se pida varias veces", async () => {
    const { orderId } = await createOrder(caller("u1"), order("clave-de-cancelar", 2));
    expect(await stock()).toBe(1);
    const attempts = await Promise.allSettled([1, 2, 3].map(() => changeStatus(admin, { orderId, status: "cancelled" })));
    expect(attempts.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(await stock()).toBe(3);
    expect((await db.doc(`orders/${orderId}`).get()).get("status")).toBe("cancelled");
  });
});
