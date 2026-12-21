import {
  assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { collection, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from "firebase/firestore";
import { readFileSync } from "node:fs";

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-tercer-mando",
    firestore: { rules: readFileSync("firestore.rules", "utf8"), host: "127.0.0.1", port: 8080 },
  });
});
afterAll(() => env.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "users/ana"), { email: "a@t.dev", displayName: "Ana", role: "customer" });
    await setDoc(doc(db, "users/jefe"), { email: "j@t.dev", displayName: "Jefe", role: "admin" });
    await setDoc(doc(db, "orders/o1"), { userId: "ana", status: "pending", total: 10 });
    await setDoc(doc(db, "carts/ana"), { lines: [] });
  });
});

const as = (uid: string) => env.authenticatedContext(uid).firestore();
const guest = () => env.unauthenticatedContext().firestore();
const product = { name: "Mouse", price: 100, stock: 1, active: true };

describe("roles y perfiles", () => {
  it("nadie puede darse el rol admin", async () => {
    await assertFails(setDoc(doc(as("eva"), "users/eva"), { email: "e", displayName: "E", role: "admin" }));
    await assertSucceeds(setDoc(doc(as("eva"), "users/eva"), { email: "e", displayName: "E", role: "customer" }));
    await assertFails(updateDoc(doc(as("ana"), "users/ana"), { role: "admin" }));
    await assertSucceeds(updateDoc(doc(as("ana"), "users/ana"), { displayName: "Ani" }));
  });

  it("cada usuario solo ve lo suyo", async () => {
    await assertFails(getDoc(doc(as("eva"), "users/ana")));
    await assertFails(getDoc(doc(as("eva"), "carts/ana")));
    await assertFails(setDoc(doc(as("eva"), "users/ana/favorites/p1"), {}));
    await assertSucceeds(setDoc(doc(as("ana"), "users/ana/favorites/p1"), {}));
  });
});

describe("catálogo", () => {
  it("se lee sin sesión y solo lo escribe un admin", async () => {
    await assertSucceeds(getDoc(doc(guest(), "products/p1")));
    await assertFails(setDoc(doc(as("ana"), "products/p1"), product));
    await assertSucceeds(setDoc(doc(as("jefe"), "products/p1"), product));
    await assertFails(setDoc(doc(as("jefe"), "products/p2"), { ...product, price: -5 }));
    await assertFails(setDoc(doc(as("ana"), "categories/x"), { name: "X", order: 1 }));
  });
});

describe("órdenes y reviews", () => {
  it("el cliente no puede crear ni modificar órdenes", async () => {
    await assertFails(setDoc(doc(as("ana"), "orders/o2"), { userId: "ana", total: 1 }));
    await assertFails(updateDoc(doc(as("ana"), "orders/o1"), { total: 1 }));
    await assertFails(updateDoc(doc(as("jefe"), "orders/o1"), { status: "completed" }));
    await assertFails(setDoc(doc(as("ana"), "reviews/p1_ana"), { rating: 5 }));
  });

  it("lista solo sus propias órdenes", async () => {
    await assertSucceeds(getDocs(query(collection(as("ana"), "orders"), where("userId", "==", "ana"))));
    await assertFails(getDocs(collection(as("ana"), "orders")));
    await assertFails(getDoc(doc(as("eva"), "orders/o1")));
    await assertSucceeds(getDocs(collection(as("jefe"), "orders")));
  });
});
