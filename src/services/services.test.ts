import * as firestore from "firebase/firestore";
import { auth } from "../config/firebase";
import { apiPost } from "./api.client";
import { uploadProductImage } from "./upload.service";

vi.mock("firebase/firestore", () => ({
  Timestamp: class {},
  collection: vi.fn((_db, ...path: string[]) => path.join("/")),
  doc: vi.fn((_db, ...path: string[]) => path.join("/")),
  query: vi.fn((ref: string, ...constraints: string[]) => ({ ref, constraints })),
  where: vi.fn((f: string, o: string, v: unknown) => `where ${f} ${o} ${String(v)}`),
  orderBy: vi.fn((f: string, d = "asc") => `orderBy ${f} ${d}`),
  limit: vi.fn((n: number) => `limit ${n}`),
  startAfter: vi.fn(() => "startAfter"),
  serverTimestamp: vi.fn(() => "now"),
  addDoc: vi.fn(), setDoc: vi.fn(), updateDoc: vi.fn(), deleteDoc: vi.fn(),
  getDoc: vi.fn(), getDocs: vi.fn(), onSnapshot: vi.fn(() => () => undefined),
}));

const real = <T>(path: string) => vi.importActual<T>(path);
afterEach(() => vi.mocked(firestore.onSnapshot).mockReset());
const snap = (id: string, data: object | undefined) => ({ id, data: () => data, exists: () => !!data });

describe("servicios de Firestore", () => {
  it("consulta el catálogo con where, orderBy, cursor y limit", async () => {
    const { listProducts } = await real<typeof import("./products.service")>("./products.service");
    const docs = Array.from({ length: 25 }, (_, i) => snap(`p${i}`, { searchTokens: ["mouse"] }));
    vi.mocked(firestore.getDocs).mockResolvedValue({ docs } as never);
    const page = await listProducts({ categoryId: "mouse", search: "mouse", sort: "price-desc" }, docs[0] as never);
    expect(page.items).toHaveLength(24);
    expect(page.hasMore).toBe(true);
    expect(vi.mocked(firestore.query).mock.calls.at(-1)?.slice(1)).toEqual([
      "where active == true", "where categoryId == mouse", "where searchTokens array-contains mouse",
      "orderBy price desc", "startAfter", "limit 25",
    ]);
  });

  it("guarda índices de búsqueda al crear y editar", async () => {
    const admin = await real<typeof import("./productAdmin.service")>("./productAdmin.service");
    const input = { name: "Ratón Pro", brand: "Boreal" } as never;
    await admin.createProduct(input);
    await admin.updateProduct("p1", input);
    await admin.deleteProduct("p1");
    expect(firestore.addDoc).toHaveBeenCalledWith("products", expect.objectContaining({ nameLower: "raton pro", ratingCount: 0 }));
    expect(firestore.updateDoc).toHaveBeenCalledWith("products/p1", expect.not.objectContaining({ ratingCount: 0 }));
    expect(firestore.deleteDoc).toHaveBeenCalledWith("products/p1");
  });

  it("no borra una categoría en uso", async () => {
    const categories = await real<typeof import("./categories.service")>("./categories.service");
    vi.mocked(firestore.getDocs).mockResolvedValueOnce({ empty: false } as never);
    await expect(categories.deleteCategory("mouse")).rejects.toThrow("tiene productos");
    vi.mocked(firestore.getDocs).mockResolvedValueOnce({ empty: true } as never);
    await categories.deleteCategory("mouse");
    await categories.saveCategory({ id: "mouse", name: "Mouse", order: 1 });
    categories.observeCategories(vi.fn(), vi.fn());
    expect(firestore.setDoc).toHaveBeenCalledWith("categories/mouse", { name: "Mouse", order: 1 });
  });

  it("crea el perfil solo una vez y siempre como cliente", async () => {
    const users = await real<typeof import("./users.service")>("./users.service");
    vi.mocked(firestore.getDoc).mockResolvedValueOnce(snap("u1", { role: "admin" }) as never);
    await users.ensureProfile("u1", "a@b.c", "Ana");
    expect(firestore.setDoc).not.toHaveBeenCalledWith("users/u1", expect.anything());
    vi.mocked(firestore.getDoc).mockResolvedValueOnce(snap("u1", undefined) as never);
    await users.ensureProfile("u1", "a@b.c", "Ana");
    expect(firestore.setDoc).toHaveBeenCalledWith("users/u1", expect.objectContaining({ role: "customer" }));
    await users.updateDisplayName("u1", "Ani");
    users.observeProfile("u1", vi.fn(), vi.fn());
  });

  it("filtra órdenes por dueño y estado", async () => {
    const orders = await real<typeof import("./orders.service")>("./orders.service");
    orders.observeOrders({ userId: "u1", status: "pending", max: 5 }, vi.fn(), vi.fn());
    expect(vi.mocked(firestore.query).mock.calls.at(-1)?.slice(1)).toEqual([
      "where userId == u1", "where status == pending", "orderBy createdAt desc", "limit 5",
    ]);
    orders.observeOrder("o1", vi.fn(), vi.fn());
  });

  it("entrega snapshots como entidades", async () => {
    const products = await real<typeof import("./products.service")>("./products.service");
    vi.mocked(firestore.onSnapshot).mockImplementation(((target: unknown, next: (s: unknown) => void) => {
      next(typeof target === "string" ? snap("p1", { name: "A" }) : { docs: [snap("p2", { name: "B" })] });
      return () => undefined;
    }) as never);
    const one = vi.fn();
    const all = vi.fn();
    products.observeProduct("p1", one, vi.fn());
    products.observeAllProducts(all, vi.fn());
    expect(one).toHaveBeenCalledWith(expect.objectContaining({ id: "p1", name: "A" }));
    expect(all).toHaveBeenCalledWith([expect.objectContaining({ id: "p2" })]);
  });

  it("escribe favoritos, carrito y lee reviews", async () => {
    const favorites = await real<typeof import("./favorites.service")>("./favorites.service");
    const cart = await real<typeof import("./cart.service")>("./cart.service");
    const reviews = await real<typeof import("./reviews.service")>("./reviews.service");
    await favorites.setFavorite("u1", "p1", true);
    await favorites.setFavorite("u1", "p1", false);
    favorites.observeFavorites("u1", vi.fn(), vi.fn());
    reviews.observeReviews("p1", vi.fn(), vi.fn());
    vi.mocked(firestore.getDoc).mockResolvedValueOnce(snap("u1", { lines: [{ productId: "p1", quantity: 2 }] }) as never);
    expect(await cart.readUserCart("u1")).toEqual([{ productId: "p1", quantity: 2 }]);
    await cart.writeUserCart("u1", []);
    localStorage.setItem("tercer-mando:cart", "{roto");
    expect(cart.readGuestCart()).toEqual([]);
    expect(firestore.deleteDoc).toHaveBeenCalledWith("users/u1/favorites/p1");
  });
});

describe("llamadas a api/ y S3", () => {
  const signIn = () => Object.assign(auth, { currentUser: { getIdToken: async () => "t" } });

  it("exige sesión", async () => {
    Object.assign(auth, { currentUser: null });
    await expect(apiPost("orders", {})).rejects.toThrow("Iniciá sesión");
  });

  describe("subida de imágenes", () => {
    class FakeXhr {
      static last: FakeXhr;
      status = 200; responseText = JSON.stringify({ imageUrl: "/api/image?key=products%2Fa.png" });
      headers: Record<string, string> = {}; sent: unknown; method = ""; url = "";
      upload: { onprogress?: (e: { lengthComputable: boolean; loaded: number; total: number }) => void } = {};
      onload?: () => void; onerror?: () => void;
      constructor() { FakeXhr.last = this; }
      open(method: string, url: string) { this.method = method; this.url = url; }
      setRequestHeader(name: string, value: string) { this.headers[name] = value; }
      send(body: unknown) {
        this.sent = body;
        this.upload.onprogress?.({ lengthComputable: true, loaded: 1, total: 2 });
        this.onload?.();
      }
    }
    beforeEach(() => vi.stubGlobal("XMLHttpRequest", FakeXhr));
    afterEach(() => vi.unstubAllGlobals());

    it("envía el archivo al servidor con la sesión y devuelve la referencia estable", async () => {
      signIn();
      const file = new File(["x"], "a.png", { type: "image/png" });
      const progress = vi.fn();
      await expect(uploadProductImage(file, progress)).resolves.toBe("/api/image?key=products%2Fa.png");
      const xhr = FakeXhr.last;
      expect(xhr).toMatchObject({ method: "POST", url: "/api/upload", sent: file });
      expect(xhr.headers).toEqual({ Authorization: "Bearer t", "Content-Type": "image/png" });
      expect(progress).toHaveBeenCalledWith(50);
    });

    it("informa archivos inválidos antes de enviarlos", async () => {
      signIn();
      await expect(uploadProductImage(new File(["x"], "a.gif", { type: "image/gif" }))).rejects.toThrow("JPG");
      await expect(uploadProductImage(new File([new Uint8Array(2 * 1024 * 1024 + 1)], "a.png", { type: "image/png" }))).rejects.toThrow("2 MB");
    });

    it("muestra el mensaje del servidor y los fallos de red", async () => {
      signIn();
      const file = new File(["x"], "a.png", { type: "image/png" });
      vi.spyOn(FakeXhr.prototype, "send").mockImplementationOnce(function (this: FakeXhr) {
        this.status = 403; this.responseText = JSON.stringify({ error: "Solo un administrador puede subir imágenes." }); this.onload?.();
      });
      await expect(uploadProductImage(file)).rejects.toThrow("administrador");
      vi.spyOn(FakeXhr.prototype, "send").mockImplementationOnce(function (this: FakeXhr) { this.onerror?.(); });
      await expect(uploadProductImage(file)).rejects.toThrow("conexión");
    });

    it("exige sesión", async () => {
      Object.assign(auth, { currentUser: null });
      await expect(uploadProductImage(new File(["x"], "a.png", { type: "image/png" }))).rejects.toThrow("Iniciá sesión");
    });
  });
});
