import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { backend } from "./mocks/backend";

// Ningún test toca Firebase real.
vi.mock("../config/firebase", () => ({ auth: { currentUser: null }, db: {} }));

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
