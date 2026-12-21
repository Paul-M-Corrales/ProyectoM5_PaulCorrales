import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { admin, customer } from "../test/fixtures";
import { renderWithProviders } from "../test/renderWithProviders";
import type { UserProfile } from "../types/user.types";
import { ProtectedRoute } from "./ProtectedRoute";

const tree = (
  <Routes>
    <Route path="/" element={<p>tienda</p>} />
    <Route path="/ingresar" element={<p>formulario de ingreso</p>} />
    <Route element={<ProtectedRoute adminOnly />}>
      <Route path="/admin" element={<p>panel secreto</p>} />
    </Route>
  </Routes>
);

describe("ProtectedRoute", () => {
  it.each<[string, UserProfile | null, string]>([
    ["un visitante va a ingresar", null, "formulario de ingreso"],
    ["un cliente vuelve a la tienda", customer, "tienda"],
    ["un admin entra", admin, "panel secreto"],
  ])("%s", async (_name, user, expected) => {
    renderWithProviders(tree, { route: "/admin", state: { user } });
    expect(await screen.findByText(expected)).toBeInTheDocument();
  });
});
