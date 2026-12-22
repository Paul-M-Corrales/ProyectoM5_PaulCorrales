import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { auth } from "../config/firebase";
import { customer, makeOrder, makeProduct } from "../test/fixtures";
import { backend } from "../test/mocks/backend";
import { renderWithProviders } from "../test/renderWithProviders";
import { AppRouter } from "./AppRouter";

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const ORDER_ID = "u1_1a2b3c4d-5678-90ab";
const requests: { idempotencyKey: string; shipping: object }[] = [];

function orders(respond: () => Response | Promise<Response> = () => HttpResponse.json({ orderId: ORDER_ID })) {
  requests.length = 0;
  server.use(http.post("*/api/orders", async ({ request }) => {
    requests.push((await request.json()) as (typeof requests)[number]);
    return respond();
  }));
}

function open() {
  Object.assign(auth, { currentUser: { getIdToken: async () => "token" } });
  backend.carts.set("u1", [{ productId: "p1", quantity: 2 }]);
  const user = userEvent.setup();
  renderWithProviders(<AppRouter />, {
    route: "/checkout",
    state: { user: customer, products: [makeProduct()], orders: [makeOrder({ id: ORDER_ID, total: 178000 })] },
  });
  return user;
}

async function review(user: ReturnType<typeof userEvent.setup>) {
  const values = ["Ana Paz", "Calle Falsa 123", "Salta", "4400"];
  for (const [index, label] of ["Nombre y apellido", "Dirección", "Ciudad", "Código postal"].entries()) {
    await user.type(await screen.findByLabelText(label), values[index]!);
  }
  await user.click(screen.getByRole("button", { name: "Revisar compra" }));
  return screen.findByRole("dialog", { name: "Revisá tu compra" });
}

describe("confirmación de compra", () => {
  it("muestra el resumen completo y no crea la orden hasta confirmar", async () => {
    orders();
    const user = open();
    const dialog = await review(user);
    const modal = within(dialog);
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(modal.getByText("Comprador").nextElementSibling).toHaveTextContent("Ana Paz");
    ["Calle Falsa 123", "Salta", "4400"].forEach((text) => expect(modal.getByText(text)).toBeInTheDocument());
    expect(modal.getByText("Teclado Boreal K75")).toBeInTheDocument();
    expect(modal.getByText(/Cantidad: 2/)).toBeInTheDocument();
    expect(modal.getAllByText(/178\.000/).length).toBeGreaterThan(0);
    expect(modal.getByText(/Compra de demostración/)).toBeInTheDocument();
    ["Modificar mis datos", "Confirmar compra", "Cerrar"].forEach((name) => expect(modal.getByRole("button", { name })).toBeInTheDocument());
    expect(requests).toHaveLength(0);
  });

  it("al modificar los datos conserva todo lo escrito", async () => {
    orders();
    const user = open();
    await review(user);
    await user.click(screen.getByRole("button", { name: "Modificar mis datos" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Nombre y apellido")).toHaveValue("Ana Paz");
    expect(screen.getByLabelText("Dirección")).toHaveValue("Calle Falsa 123");
    expect(screen.getByLabelText("Ciudad")).toHaveValue("Salta");
    expect(screen.getByLabelText("Código postal")).toHaveValue("4400");
    expect(requests).toHaveLength(0);
  });

  it("se cierra con Escape y con la X, y devuelve el foco al botón", async () => {
    orders();
    const user = open();
    await review(user);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Revisar compra" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Revisar compra" }));
    await user.click(await screen.findByRole("button", { name: "Cerrar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("mantiene el foco dentro del diálogo", async () => {
    orders();
    const user = open();
    const dialog = await review(user);
    expect(dialog).toHaveFocus();
    for (let i = 0; i < 6; i++) await user.tab();
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    await user.tab({ shift: true });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
  });

  it("no envía dos veces aunque se toque dos veces el botón", async () => {
    orders(async () => { await delay(60); return HttpResponse.json({ orderId: ORDER_ID }); });
    const user = open();
    await review(user);
    await user.dblClick(screen.getByRole("button", { name: "Confirmar compra" }));
    expect(screen.getByRole("button", { name: "Confirmando…" })).toBeDisabled();
    expect(await screen.findByRole("heading", { name: "Compra registrada" })).toBeInTheDocument();
    expect(requests).toHaveLength(1);
  });

  it("si falla conserva el carrito, explica el error y permite reintentar con la misma clave", async () => {
    let calls = 0;
    orders(() => (++calls === 1 ? HttpResponse.json({ error: "No hay stock suficiente de Teclado Boreal K75." }, { status: 409 }) : HttpResponse.json({ orderId: ORDER_ID })));
    const user = open();
    const dialog = await review(user);
    await user.click(screen.getByRole("button", { name: "Confirmar compra" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("No hay stock suficiente");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(backend.carts.get("u1")).toEqual([{ productId: "p1", quantity: 2 }]);
    await user.click(screen.getByRole("button", { name: "Confirmar compra" }));
    await screen.findByRole("heading", { name: "Compra registrada" });
    expect(requests[0]!.idempotencyKey).toBe(requests[1]!.idempotencyKey);
  });

  it("al terminar informa orden, fecha, total y estado pendiente, sin simular un pago aprobado", async () => {
    orders();
    const user = open();
    await review(user);
    await user.click(screen.getByRole("button", { name: "Confirmar compra" }));
    const heading = await screen.findByRole("heading", { name: "Compra registrada" });
    expect(heading).toHaveFocus();
    expect(screen.getByText("#1A2B3C4D")).toBeInTheDocument();
    expect(await screen.findByText("Pendiente")).toBeInTheDocument();
    expect(screen.getByText(/178\.000/)).toBeInTheDocument();
    expect(screen.getByText(/2026/)).toBeInTheDocument();
    expect(screen.getByText(/no se realizó ningún cobro/)).toBeInTheDocument();
    expect(screen.queryByText(/aprobad|pago exitoso|pagado/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver detalle de compra" })).toHaveAttribute("href", `/ordenes/${ORDER_ID}`);
    expect(screen.getByRole("link", { name: "Volver al catálogo" })).toHaveAttribute("href", "/catalogo");
    expect(screen.getByText(/Orden #1A2B3C4D registrada/)).toBeInTheDocument();
    await waitFor(() => expect(backend.carts.get("u1")).toEqual([]));
  });
});
