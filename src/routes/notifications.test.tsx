import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { customer, makeProduct } from "../test/fixtures";
import { backend } from "../test/mocks/backend";
import { favoritesService } from "../test/mocks/services";
import { renderWithProviders } from "../test/renderWithProviders";
import { AppRouter } from "./AppRouter";

const open = (route: string, product = makeProduct(), user: typeof customer | null = customer) => {
  const driver = userEvent.setup();
  renderWithProviders(<AppRouter />, { route, state: { user, products: [product] } });
  return driver;
};
const addButton = async () => {
  const button = await screen.findByRole("button", { name: "Agregar al carrito" });
  await waitFor(() => expect(button).toBeEnabled());
  return button;
};

describe("avisos del carrito", () => {
  it("confirma con el nombre del producto al agregarlo", async () => {
    const user = open("/catalogo");
    await user.click(await addButton());
    expect(await screen.findByText("Teclado Boreal K75 se agregó al carrito.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Carrito (1)" })).toBeInTheDocument();
  });

  it("avisa el error de stock y no cuenta de más ni anuncia un éxito falso", async () => {
    const user = open("/catalogo", makeProduct({ stock: 1 }));
    const add = await addButton();
    await user.click(add);
    await user.click(add);
    expect(await screen.findByRole("alert")).toHaveTextContent("No hay stock suficiente de Teclado Boreal K75");
    expect(screen.getAllByText("Teclado Boreal K75 se agregó al carrito.")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Carrito (1)" })).toBeInTheDocument();
  });

  it("dos toques seguidos no superan el stock", async () => {
    const user = open("/catalogo", makeProduct({ stock: 1 }));
    await user.dblClick(await addButton());
    expect(screen.getByRole("link", { name: "Carrito (1)" })).toBeInTheDocument();
    expect(screen.getAllByText("Teclado Boreal K75 se agregó al carrito.")).toHaveLength(1);
  });

  it("confirma al quitar un producto del carrito", async () => {
    backend.carts.set("u1", [{ productId: "p1", quantity: 1 }]);
    const user = open("/carrito");
    await user.click(await screen.findByRole("button", { name: "Quitar Teclado Boreal K75" }));
    expect(await screen.findByText("Teclado Boreal K75 se quitó del carrito.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Carrito (0)" })).toBeInTheDocument();
  });
});

describe("avisos de favoritos", () => {
  it("confirma al agregar y al quitar, con el nombre", async () => {
    const user = open("/producto/p1");
    const favorite = await screen.findByRole("button", { name: /Favorito/ });
    await user.click(favorite);
    expect(await screen.findByText("Teclado Boreal K75 se agregó a favoritos.")).toBeInTheDocument();
    await waitFor(() => expect(favorite).toHaveAttribute("aria-pressed", "true"));
    await user.click(favorite);
    expect(await screen.findByText("Teclado Boreal K75 se quitó de favoritos.")).toBeInTheDocument();
  });

  it("si falla el guardado muestra el error y no el éxito", async () => {
    favoritesService.setFavorite.mockRejectedValueOnce(new Error("sin conexión"));
    const user = open("/producto/p1");
    await user.click(await screen.findByRole("button", { name: /Favorito/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos actualizar los favoritos de Teclado Boreal K75");
    expect(screen.queryByText(/se agregó a favoritos/)).not.toBeInTheDocument();
  });

  it("sin sesión lleva a ingresar y no anuncia nada", async () => {
    const user = open("/producto/p1", makeProduct(), null);
    await user.click(await screen.findByRole("button", { name: /Favorito/ }));
    expect(await screen.findByRole("heading", { name: "Ingresá a tu cuenta" })).toBeInTheDocument();
    expect(screen.queryByText(/favoritos\./)).not.toBeInTheDocument();
  });
});
