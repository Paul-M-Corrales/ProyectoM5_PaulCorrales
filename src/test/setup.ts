import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { backend } from "./mocks/backend";

// Ningún test toca Firebase real.
vi.mock("../config/firebase", () => ({ auth: { currentUser: null }, db: {} }));

// Ningún test escribe en AWS real: se descartan las credenciales del entorno del desarrollador (cada test que las
// necesita las define con vi.stubEnv) y el cliente de S3 rechaza cualquier envío que el test no haya reemplazado.
// (src/ no tiene tipos de Node, de ahí el acceso por globalThis)
const processEnv = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
for (const name of ["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_SESSION_TOKEN", "AWS_PROFILE", "AWS_S3_BUCKET"]) {
  delete processEnv[name];
}
vi.mock("@aws-sdk/client-s3", async (original) => {
  const sdk = await original<typeof import("@aws-sdk/client-s3")>();
  return {
    ...sdk,
    S3Client: class extends sdk.S3Client {
      override send = (() => { throw new Error("Bloqueado: las pruebas no pueden usar el S3 real."); }) as never;
    },
  };
});

// Diagnóstico: si los matchers de jest-dom no quedaron registrados en este proceso, se falla una sola vez y con la causa,
// en lugar de decenas de errores «Invalid Chai property». No oculta nada: el archivo de pruebas sigue fallando.
beforeAll(() => {
  try {
    void (expect(null) as unknown as Record<string, unknown>).toBeInTheDocument;
  } catch (cause) {
    const { pid, env } = (globalThis as unknown as { process: { pid: number; env: Record<string, string | undefined> } }).process;
    // pid y worker permiten ver si el proceso ya había ejecutado otro archivo (módulos nativos reutilizados).
    throw new Error(`Preparación de pruebas incompleta: los matchers de @testing-library/jest-dom no están registrados en este proceso de Vitest (pid ${pid}, worker ${env.VITEST_WORKER_ID ?? "?"}, pool ${env.VITEST_POOL_ID ?? "?"}).`, { cause });
  }
});

afterEach(() => {
  cleanup();
  backend.reset();
  vi.restoreAllMocks();
});

vi.mock("../services/auth.service", async () => (await import("./mocks/services")).authService);
vi.mock("../services/users.service", async () => (await import("./mocks/services")).usersService);
vi.mock("../services/products.service", async () => (await import("./mocks/services")).productsService);
vi.mock("../services/categories.service", async () => (await import("./mocks/services")).categoriesService);
vi.mock("../services/favorites.service", async () => (await import("./mocks/services")).favoritesService);
vi.mock("../services/cart.service", async (original) => {
  const { backend: state } = await import("./mocks/backend");
  return {
    ...(await original<typeof import("../services/cart.service")>()),
    readUserCart: async (uid: string) => state.carts.get(uid) ?? [],
    writeUserCart: async (uid: string, lines: never[]) => void state.carts.set(uid, lines),
  };
});
vi.mock("../services/orders.service", async (original) => {
  const { backend: state } = await import("./mocks/backend");
  return {
    ...(await original<typeof import("../services/orders.service")>()),
    observeOrders: (_q: object, onData: (o: object[]) => void) => state.watch(() => onData(state.orders)),
    observeOrder: (id: string, onData: (o: object | null) => void) =>
      state.watch(() => onData(state.orders.find((o) => o.id === id) ?? null)),
  };
});
vi.mock("../services/reviews.service", async (original) => ({
  ...(await original<typeof import("../services/reviews.service")>()),
  observeReviews: (_id: string, onData: (r: object[]) => void) => {
    queueMicrotask(() => onData([]));
    return () => undefined;
  },
}));
