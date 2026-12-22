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
    expect(await screen.findByText("Poné un nombre de al menos 3 letras.")).toBeInTheDocument();
    expect(screen.getByText("Ingresá el precio.")).toBeInTheDocument();
  });

  describe("precio y stock", () => {
    const save = () => screen.getByRole("button", { name: "Guardar producto" });
    const editing = async () => {
      const user = userEvent.setup();
      open("/admin/productos/p1");
      return { user, price: await screen.findByLabelText("Precio (ARS)"), stock: await screen.findByLabelText("Stock") };
    };

    it("usa teclado numérico en el celular", async () => {
      const { price, stock } = await editing();
      [price, stock].forEach((field) => {
        expect(field).toHaveAttribute("inputmode", "numeric");
        expect(field).toHaveAttribute("pattern", "[0-9]*");
      });
    });

    it("deja borrar el valor por completo mientras se edita", async () => {
      const { user, price, stock } = await editing();
      await user.clear(stock);
      await user.clear(price);
      expect(stock).toHaveValue("");
      expect(price).toHaveValue("");
    });

    it("no deja ceros a la izquierda", async () => {
      const { user, stock } = await editing();
      await user.clear(stock);
      await user.type(stock, "01");
      expect(stock).toHaveValue("1");
      await user.clear(stock);
      await user.type(stock, "0");
      expect(stock).toHaveValue("0");
    });

    it("guarda stock 0 como número", async () => {
      const service = await import("../services/productAdmin.service");
      const { user, stock } = await editing();
      await user.clear(stock);
      await user.type(stock, "0");
      await user.click(save());
      expect(service.updateProduct).toHaveBeenCalledWith("p1", expect.objectContaining({ stock: 0, price: 89000 }));
    });

    it.each([
      ["stock", "", "Ingresá el stock."],
      ["stock", "-3", "El stock no puede ser negativo."],
      ["stock", "2.5", "El stock no puede tener decimales."],
      ["precio", "", "Ingresá el precio."],
      ["precio", "0", "El precio debe ser mayor a cero."],
      ["precio", "10,5", "El precio no puede tener decimales."],
    ])("rechaza %s = %j", async (which, value, message) => {
      const service = await import("../services/productAdmin.service");
      vi.mocked(service.updateProduct).mockClear();
      const { user, price, stock } = await editing();
      const field = which === "stock" ? stock : price;
      await user.clear(field);
      if (value) await user.type(field, value);
      await user.click(save());
      expect(await screen.findByText(message)).toBeInTheDocument();
      expect(field).toHaveAttribute("aria-invalid", "true");
      expect(field).toHaveFocus();
      expect(service.updateProduct).not.toHaveBeenCalled();
    });

    it("quita el error al corregir el campo", async () => {
      const { user, stock } = await editing();
      await user.clear(stock);
      await user.click(save());
      expect(await screen.findByText("Ingresá el stock.")).toBeInTheDocument();
      await user.type(stock, "3");
      expect(screen.queryByText("Ingresá el stock.")).not.toBeInTheDocument();
    });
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
