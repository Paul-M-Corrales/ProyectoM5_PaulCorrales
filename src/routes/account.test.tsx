import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as reviewsService from "../services/reviews.service";
import { customer, makeOrder, makeProduct } from "../test/fixtures";
import { productsService, usersService } from "../test/mocks/services";
import { renderWithProviders } from "../test/renderWithProviders";
import { AppRouter } from "./AppRouter";

const open = (route: string, state = {}) =>
  renderWithProviders(<AppRouter />, { route, state: { user: customer, products: [makeProduct()], ...state } });

describe("cuenta del cliente", () => {
  it("lista las compras y abre el detalle", async () => {
    const user = userEvent.setup();
    open("/ordenes", { orders: [makeOrder()] });
    await user.click(await screen.findByRole("link", { name: /1 ítem/ }));
    expect(await screen.findByRole("heading", { name: "Detalle de compra" })).toBeInTheDocument();
    expect(screen.getByText(/1 × Teclado/)).toBeInTheDocument();
  });

  it("avisa cuando no hay compras o la orden no existe", async () => {
    const { unmount } = open("/ordenes", { orders: [] });
    expect(await screen.findByText("Todavía no hiciste compras")).toBeInTheDocument();
    unmount();
    open("/ordenes/otra");
    expect(await screen.findByRole("alert")).toHaveTextContent("No encontramos");
  });

  it("actualiza el nombre del perfil", async () => {
    const user = userEvent.setup();
    open("/perfil");
    const name = await screen.findByLabelText("Nombre visible");
    await user.clear(name);
    await user.type(name, "Ana Paz");
    await user.click(screen.getByRole("button", { name: "Guardar" }));
    expect(usersService.updateDisplayName).toHaveBeenCalledWith("u1", "Ana Paz");
    expect(await screen.findByRole("status")).toHaveTextContent("guardados");
  });

  it("envía una opinión y muestra el rechazo del servidor", async () => {
    const send = vi.spyOn(reviewsService, "sendReview").mockRejectedValue(new Error("Necesitás una compra."));
    const user = userEvent.setup();
    open("/producto/p1", { products: [makeProduct({ ratingSum: 9, ratingCount: 2 })] });
    await user.type(await screen.findByLabelText("Comentario"), "Excelente");
    await user.selectOptions(screen.getByLabelText("Puntaje"), "4");
    await user.click(screen.getByRole("button", { name: "Publicar opinión" }));
    expect(send).toHaveBeenCalledWith("p1", 4, "Excelente");
    expect(await screen.findByRole("alert")).toHaveTextContent("Necesitás una compra.");
    expect(screen.getByLabelText("4.5 de 5, 2 opiniones")).toBeInTheDocument();
  });

  it("cambia cantidades en el carrito y filtra el catálogo", async () => {
    const user = userEvent.setup();
    productsService.listProducts.mockResolvedValue({ items: [makeProduct()], cursor: null, hasMore: false });
    open("/catalogo");
    const add = await screen.findByRole("button", { name: "Agregar al carrito" });
    await waitFor(() => expect(add).toBeEnabled());
    await user.selectOptions(screen.getByLabelText("Ordenar"), "price-asc");
    await user.selectOptions(screen.getByLabelText("Categoría"), "mouse");
    await user.type(screen.getByLabelText("Buscar por nombre o marca"), "boreal");
    await user.click(await screen.findByRole("button", { name: "Agregar al carrito" }));
    await user.click(screen.getByRole("link", { name: "Carrito (1)" }));
    await user.click(await screen.findByRole("button", { name: "Sumar uno" }));
    expect(screen.getByText(/2 productos/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Restar uno" }));
    await user.click(screen.getByRole("button", { name: /Quitar/ }));
    expect(screen.getByText("Tu carrito está vacío")).toBeInTheDocument();
  });

  it("muestra la página 404 y navega desde el inicio", async () => {
    const user = userEvent.setup();
    open("/no-existe");
    await user.click(await screen.findByRole("link", { name: "Volver al inicio" }));
    await user.click(await screen.findByRole("link", { name: "Teclados" }));
    expect(await screen.findByRole("heading", { name: "Catálogo" })).toBeInTheDocument();
  });
});
