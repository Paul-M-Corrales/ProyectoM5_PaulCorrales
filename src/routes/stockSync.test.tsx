// Regresión: el stock visible en el catálogo debe actualizarse solo después de una operación confirmada.
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { auth } from "../config/firebase";
import { productsService } from "../test/mocks/services";
import { admin, customer, makeOrder, makeProduct } from "../test/fixtures";
import { backend } from "../test/mocks/backend";
import { renderWithProviders } from "../test/renderWithProviders";
import { AppRouter } from "./AppRouter";

// La edición administrativa escribe en Firestore: se reemplaza el SDK por un «servidor» que deja el stock en 9.
vi.mock("firebase/firestore", async (original) => ({
  ...(await original<typeof import("firebase/firestore")>()),
  doc: () => ({}),
  updateDoc: async () => {
    const { backend: state } = await import("../test/mocks/backend");
    state.products = state.products.map((p) => ({ ...p, stock: 9 }));
  },
}));

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const ORDER_ID = "u1_1a2b3c4d-5678-90ab";
const setStock = (stock: number) => void (backend.products = backend.products.map((p) => ({ ...p, stock })));

/** El «servidor»: al aceptar la orden descuenta el stock; al cancelar lo devuelve. Los datos viven en backend. */
function serverBuys(quantity: number, status = 200) {
  server.use(http.post("*/api/orders", () => {
    if (status !== 200) return HttpResponse.json({ error: "No hay stock suficiente de Teclado Boreal K75." }, { status });
    setStock(backend.products[0]!.stock - quantity);
    return HttpResponse.json({ orderId: ORDER_ID });
  }));
}

function openCheckout(stock: number, quantity = 1) {
  Object.assign(auth, { currentUser: { getIdToken: async () => "token" } });
  backend.carts.set("u1", [{ productId: "p1", quantity }]);
  productsService.listProducts.mockClear();
  renderWithProviders(<AppRouter />, { route: "/checkout", state: { user: customer, products: [makeProduct({ stock })], orders: [] } });
  return userEvent.setup();
}

async function buy(user: ReturnType<typeof userEvent.setup>) {
  const values = ["Ana Paz", "Calle Falsa 123", "Salta", "4400"];
  for (const [index, label] of ["Nombre y apellido", "Dirección", "Ciudad", "Código postal"].entries()) {
    await user.type(await screen.findByLabelText(label), values[index]!);
  }
  await user.click(screen.getByRole("button", { name: "Revisar compra" }));
  await user.click(await screen.findByRole("button", { name: "Confirmar compra" }));
  await screen.findByRole("heading", { name: "Compra registrada" });
}

const goTo = (user: ReturnType<typeof userEvent.setup>, name: string) => user.click(screen.getByRole("link", { name }));

describe("el stock visible se actualiza sin recargar la página", () => {
  it("compra de 1 unidad con stock 2: el catálogo pasa a «Queda 1» y no relee de más", async () => {
    serverBuys(1);
    const user = openCheckout(2);
    await waitFor(() => expect(productsService.listProducts).toHaveBeenCalledTimes(1)); // lectura inicial, con stock 2
    await buy(user);
    await goTo(user, "Catálogo");
    expect(await screen.findByText("Queda 1")).toBeInTheDocument();
    expect(screen.queryByText("Quedan 2")).not.toBeInTheDocument();
    expect(productsService.listProducts).toHaveBeenCalledTimes(2); // inicial + una sola relectura
    await goTo(user, "Favoritos");
    await goTo(user, "Catálogo");
    expect(productsService.listProducts).toHaveBeenCalledTimes(2); // al día: volver al catálogo no lee otra vez
  });

  it("comprar la última unidad: «Sin stock» y el botón de compra deshabilitado", async () => {
    serverBuys(1);
    const user = openCheckout(1);
    await buy(user);
    await goTo(user, "Catálogo");
    const card = (await screen.findByRole("heading", { name: "Teclado Boreal K75" })).closest("article")!;
    await waitFor(() => expect(within(card).getByRole("button", { name: "Sin stock" })).toBeDisabled());
    expect(within(card).getAllByText("Sin stock").length).toBeGreaterThan(0);
  });

  it("después de comprar, el recorrido catálogo → favoritos → mis compras → catálogo muestra el stock nuevo", async () => {
    serverBuys(1);
    const user = openCheckout(2);
    await buy(user);
    await goTo(user, "Favoritos");
    await goTo(user, "Mis compras");
    await goTo(user, "Catálogo");
    expect(await screen.findByText("Queda 1")).toBeInTheDocument();
    expect(productsService.listProducts).toHaveBeenCalledTimes(2);
  });

  it("una compra rechazada no cambia el stock visible ni provoca lecturas", async () => {
    serverBuys(1, 409);
    const user = openCheckout(2);
    await user.type(await screen.findByLabelText("Nombre y apellido"), "Ana Paz");
    await user.type(screen.getByLabelText("Dirección"), "Calle Falsa 123");
    await user.type(screen.getByLabelText("Ciudad"), "Salta");
    await user.type(screen.getByLabelText("Código postal"), "4400");
    await user.click(screen.getByRole("button", { name: "Revisar compra" }));
    await user.click(await screen.findByRole("button", { name: "Confirmar compra" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No hay stock suficiente");
    await user.click(screen.getByRole("button", { name: "Cerrar" }));
    await goTo(user, "Catálogo");
    expect(await screen.findByText("Quedan 2")).toBeInTheDocument();
    expect(productsService.listProducts).toHaveBeenCalledTimes(1);
  });

  it("la cancelación de una orden devuelve el stock al catálogo", async () => {
    Object.assign(auth, { currentUser: { getIdToken: async () => "token" } });
    server.use(http.post("*/api/order-status", () => {
      setStock(backend.products[0]!.stock + 1); // el servidor repone en una transacción
      return HttpResponse.json({ status: "cancelled" });
    }));
    productsService.listProducts.mockClear();
    renderWithProviders(<AppRouter />, {
      route: "/admin/ordenes",
      state: { user: admin, products: [makeProduct({ stock: 1 })], orders: [makeOrder({ id: "o1", status: "pending" })] },
    });
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Pasar a cancelada" }));
    await goTo(user, "Volver a la tienda");
    await goTo(user, "Catálogo");
    expect(await screen.findByText("Quedan 2")).toBeInTheDocument();
  });

  it("una edición administrativa del stock se refleja al volver al catálogo", async () => {
    const { updateProduct } = await import("../services/productAdmin.service");
    renderWithProviders(<AppRouter />, { route: "/catalogo", state: { user: admin, products: [makeProduct({ stock: 1 })] } });
    expect(await screen.findByText("Queda 1")).toBeInTheDocument();
    const user = userEvent.setup();
    await user.click(screen.getAllByRole("link", { name: "Admin" }).find((link) => link.getAttribute("href") === "/admin")!);
    await updateProduct("p1", { ...makeProduct(), stock: 9 });
    await goTo(user, "Volver a la tienda");
    await goTo(user, "Catálogo");
    expect(await screen.findByText("Disponible")).toBeInTheDocument();
  });
});
