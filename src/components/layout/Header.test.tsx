import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppRouter } from "../../routes/AppRouter";
import { admin, customer, makeProduct } from "../../test/fixtures";
import { backend } from "../../test/mocks/backend";
import { renderWithProviders } from "../../test/renderWithProviders";

describe("header", () => {
  it("no usa menú hamburguesa: todas las opciones están a la vista", async () => {
    renderWithProviders(<AppRouter />, { route: "/", state: { user: customer, products: [makeProduct()] } });
    const nav = await screen.findByRole("navigation", { name: "Principal" });
    ["Catálogo", "Favoritos", "Mis compras", "Ana"].forEach((name) => expect(within(nav).getByRole("link", { name })).toBeVisible());
    expect(screen.getByRole("button", { name: "Salir" })).toBeVisible();
    expect(screen.queryByRole("button", { name: /men[uú]|hamburgues|abrir/i })).not.toBeInTheDocument();
  });

  it("muestra el enlace al panel solo al administrador", async () => {
    const hrefs = () => screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    const view = renderWithProviders(<AppRouter />, { route: "/", state: { user: admin } });
    await screen.findByRole("button", { name: "Salir" });
    expect(hrefs()).toContain("/admin");
    view.unmount();
    renderWithProviders(<AppRouter />, { route: "/", state: { user: customer } });
    await screen.findByRole("button", { name: "Salir" });
    expect(hrefs()).not.toContain("/admin");
  });

  it("sin sesión ofrece Ingresar y el carrito", async () => {
    renderWithProviders(<AppRouter />, { route: "/" });
    expect(await screen.findByRole("link", { name: "Ingresar" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Carrito (0)" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Favoritos" })).not.toBeInTheDocument();
  });

  it("el ícono del carrito lleva un contador que se actualiza solo", async () => {
    backend.carts.set("u1", [{ productId: "p1", quantity: 2 }]);
    const user = userEvent.setup();
    renderWithProviders(<AppRouter />, { route: "/catalogo", state: { user: customer, products: [makeProduct()] } });
    const cart = await screen.findByRole("link", { name: "Carrito (2)" });
    expect(cart).toHaveTextContent("2");
    expect(cart.querySelector("svg")).toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: "Agregar al carrito" }));
    expect(await screen.findByRole("link", { name: "Carrito (3)" })).toHaveTextContent("3");
  });

  it("sin productos no muestra contador", async () => {
    renderWithProviders(<AppRouter />, { route: "/", state: { user: customer } });
    const cart = await screen.findByRole("link", { name: "Carrito (0)" });
    expect(cart).not.toHaveTextContent(/\d/);
  });
});
