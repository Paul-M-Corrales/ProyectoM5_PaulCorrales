import { describe, expect, it } from "vitest";
import { categories } from "../../scripts/catalog/index";
import { DEFAULT_BACKDROP, backdropForCategory, backdropForPath, loadBackdropUrl } from "./backdrops";

const files = import.meta.glob("../assets/backdrops/*.webp");
const exists = (name: string) => `../assets/backdrops/${name}.webp` in files;

describe("backdrops", () => {
  it("cada categoría del catálogo tiene su propia imagen, existente y distinta", () => {
    const names = categories.map((c) => backdropForCategory(c.id));
    expect(new Set(names).size).toBe(categories.length);
    names.forEach((name) => {
      expect(name).not.toBe(DEFAULT_BACKDROP);
      expect(exists(name)).toBe(true);
    });
  });

  it("'Todas las categorías' y las desconocidas usan el fondo general", () => {
    expect(backdropForCategory("")).toBe("todas");
    expect(backdropForCategory("inexistente")).toBe("todas");
    expect(exists("todas")).toBe(true);
  });

  it("resuelve una URL por nombre bajo demanda", async () => {
    expect(await loadBackdropUrl("sillas")).toContain("sillas");
    expect(await loadBackdropUrl("todas")).toContain("todas");
    await expect(loadBackdropUrl("inexistente")).rejects.toThrow();
  });

  it("asigna un fondo existente a cada pantalla y hereda en subrutas", () => {
    const screens = { "/carrito": "carrito", "/checkout": "checkout", "/favoritos": "favoritos",
      "/ordenes": "mis-compras", "/ordenes/abc": "mis-compras", "/perfil": "perfil" };
    Object.entries(screens).forEach(([path, name]) => {
      expect(backdropForPath(path)).toBe(name);
      expect(exists(name)).toBe(true);
    });
  });

  it("no asigna fondo al inicio, al catálogo, a los créditos ni al resto", () => {
    ["/", "/catalogo", "/creditos", "/producto/x", "/admin", "/no-existe"].forEach((path) =>
      expect(backdropForPath(path)).toBeNull());
  });
});
