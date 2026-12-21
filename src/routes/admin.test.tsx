import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as ordersService from "../services/orders.service";
import { admin, makeOrder, makeProduct } from "../test/fixtures";
import { categoriesService } from "../test/mocks/services";
import { renderWithProviders } from "../test/renderWithProviders";
import { AppRouter } from "./AppRouter";

vi.mock("../services/productAdmin.service", () => ({
  createProduct: vi.fn(async () => undefined),
  updateProduct: vi.fn(async () => undefined),
  deleteProduct: vi.fn(async () => undefined),
}));

const open = (route: string) =>
  renderWithProviders(<AppRouter />, {
    route,
    state: { user: admin, products: [makeProduct()], orders: [makeOrder()] },
  });

describe("panel de administración", () => {
  it("muestra el resumen de ventas", async () => {
    open("/admin");
    expect(await screen.findByRole("heading", { name: "Resumen" })).toBeInTheDocument();
    expect(screen.getByText("Ventas")).toBeInTheDocument();
  });

  it("edita un producto", async () => {
    const service = await import("../services/productAdmin.service");
    const user = userEvent.setup();
    open("/admin/productos/p1");
    const stock = await screen.findByLabelText("Stock");
    await user.clear(stock);
    await user.type(stock, "7");
    await user.click(screen.getByRole("button", { name: "Guardar producto" }));
    expect(service.updateProduct).toHaveBeenCalledWith("p1", expect.objectContaining({ stock: 7 }));
  });

  it("no crea un producto incompleto", async () => {
    const user = userEvent.setup();
    open("/admin/productos/nuevo");
    await user.click(await screen.findByRole("button", { name: "Guardar producto" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("nombre");
  });

  it("borra con confirmación", async () => {
    const service = await import("../services/productAdmin.service");
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();
    open("/admin/productos");
    await user.click(await screen.findByRole("button", { name: /Borrar Teclado/ }));
    expect(service.deleteProduct).toHaveBeenCalledWith("p1");
  });

  it("agrega y borra categorías", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const user = userEvent.setup();
    open("/admin/categorias");
    await user.type(await screen.findByLabelText("Nombre de la nueva categoría"), "Sillas gamer");
    await user.click(screen.getByRole("button", { name: "Agregar" }));
    expect(categoriesService.saveCategory).toHaveBeenCalledWith({ id: "sillas-gamer", name: "Sillas gamer", order: 3 });
    await user.click(screen.getByRole("button", { name: "Borrar Mouse" }));
    expect(categoriesService.deleteCategory).toHaveBeenCalledWith("mouse");
  });

  it("cambia el estado de una orden", async () => {
    const change = vi.spyOn(ordersService, "changeOrderStatus").mockResolvedValue({ status: "processing" });
    const user = userEvent.setup();
    open("/admin/ordenes");
    await user.click(await screen.findByRole("button", { name: "Pasar a en preparación" }));
    expect(change).toHaveBeenCalledWith("o1", "processing");
    expect(screen.queryByRole("button", { name: "Pasar a completada" })).not.toBeInTheDocument();
  });
});
