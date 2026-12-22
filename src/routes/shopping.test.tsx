import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { auth } from "../config/firebase";
import { customer, makeProduct } from "../test/fixtures";
import { backend } from "../test/mocks/backend";
import { authService } from "../test/mocks/services";
import { renderWithProviders } from "../test/renderWithProviders";
import { AppRouter } from "./AppRouter";

const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const state = () => ({ user: customer, products: [makeProduct()] });

describe("flujo de compra", () => {
  it("agrega desde el catálogo, reintenta con la misma clave y registra la orden", async () => {
    Object.assign(auth, { currentUser: { getIdToken: async () => "token" } });
    const keys: string[] = [];
    server.use(
      http.post("*/api/orders", async ({ request }) => {
        const body = (await request.json()) as { idempotencyKey: string; items: object[] };
        keys.push(body.idempotencyKey);
        if (keys.length === 1) return HttpResponse.json({ error: "Falló la red" }, { status: 500 });
        expect(body.items).toEqual([{ productId: "p1", quantity: 1 }]);
        return HttpResponse.json({ orderId: "o1" });
      }),
    );
    const user = userEvent.setup();
    renderWithProviders(<AppRouter />, { route: "/catalogo", state: state() });

    const add = await screen.findByRole("button", { name: "Agregar al carrito" });
    await waitFor(() => expect(add).toBeEnabled());
    await user.click(add);
    await user.click(screen.getByRole("link", { name: "Carrito (1)" }));
    await user.click(await screen.findByRole("link", { name: "Continuar compra" }));
    for (const label of ["Nombre y apellido", "Dirección", "Ciudad", "Código postal"]) {
      await user.type(screen.getByLabelText(label), "4400 Salta");
    }
    await user.click(screen.getByRole("button", { name: "Revisar compra" }));
    const confirm = await screen.findByRole("button", { name: "Confirmar compra" });
    await user.click(confirm);
    expect(await screen.findByRole("alert")).toHaveTextContent("Falló la red");
    await user.click(confirm);
    expect(await screen.findByRole("heading", { name: "Compra registrada" })).toBeInTheDocument();
    await waitFor(() => expect(backend.carts.get("u1")).toEqual([]));
    expect(keys[0]).toBe(keys[1]);
  });

  it("guarda y quita favoritos", async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppRouter />, { route: "/producto/p1", state: state() });
    const favorite = await screen.findByRole("button", { name: /Favorito/ });
    await user.click(favorite);
    await waitFor(() => expect(favorite).toHaveAttribute("aria-pressed", "true"));
    await user.click(screen.getByRole("link", { name: "Favoritos" }));
    expect(await screen.findByRole("heading", { name: "Teclado Boreal K75" })).toBeInTheDocument();
  });

  it("no deja agregar un producto sin stock", async () => {
    renderWithProviders(<AppRouter />, { route: "/catalogo", state: { products: [makeProduct({ stock: 0 })] } });
    expect(await screen.findByRole("button", { name: "Sin stock" })).toBeDisabled();
  });

  it("ingresa con correo y con Google", async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppRouter />, { route: "/ingresar" });
    await user.type(await screen.findByLabelText("Correo"), "ana@test.dev");
    await user.type(screen.getByLabelText("Contraseña"), "Secreto!1");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(authService.login).toHaveBeenCalledWith("ana@test.dev", "Secreto!1");
    await user.click(screen.getByRole("button", { name: "Continuar con Google" }));
    expect(authService.loginWithGoogle).toHaveBeenCalled();
  });

  it("registra una cuenta y cierra sesión", async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppRouter />, { route: "/registrarse" });
    await user.type(await screen.findByLabelText("Nombre"), "Ana");
    await user.type(screen.getByLabelText("Correo"), "ana@test.dev");
    await user.type(screen.getByLabelText("Contraseña"), "Secreto!1");
    await user.click(screen.getByRole("button", { name: "Registrarme" }));
    expect(authService.register).toHaveBeenCalledWith("Ana", "ana@test.dev", "Secreto!1");
    backend.user = customer;
    backend.emit();
    await user.click(await screen.findByRole("button", { name: "Salir" }));
    expect(await screen.findByRole("link", { name: "Ingresar" })).toBeInTheDocument();
  });
});
