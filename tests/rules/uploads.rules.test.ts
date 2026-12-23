import { assertFails, initializeTestEnvironment, type RulesTestEnvironment } from "@firebase/rules-unit-testing";
import { deleteDoc, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { readFileSync } from "node:fs";

// `uploads/{id}` guarda las autorizaciones de subida de imágenes: solo el servidor (Admin SDK) las lee y escribe.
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
    await setDoc(doc(db, "users/jefe"), { email: "j@t.dev", displayName: "Jefe", role: "admin" });
    await setDoc(doc(db, "uploads/u1"), { uid: "jefe", key: "products/u1.png", status: "pending" });
  });
});

describe("autorizaciones de subida", () => {
  it.each([["administrador", "jefe"], ["cliente", "ana"]])("un %s no puede leer ni escribir uploads", async (_name, uid) => {
    const db = env.authenticatedContext(uid).firestore();
    await assertFails(getDoc(doc(db, "uploads/u1")));
    await assertFails(setDoc(doc(db, "uploads/nuevo"), { uid, key: "products/nuevo.png", status: "ready" }));
    await assertFails(updateDoc(doc(db, "uploads/u1"), { status: "ready" }));
    await assertFails(deleteDoc(doc(db, "uploads/u1")));
  });

  it("un visitante tampoco", async () => {
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), "uploads/u1")));
  });
});
