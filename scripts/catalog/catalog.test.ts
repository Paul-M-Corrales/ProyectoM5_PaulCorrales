// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { categories, products } from "./index.js";

const unique = (values: string[]) => new Set(values).size === values.length;

describe("catálogo inicial", () => {
  it("tiene al menos 100 productos en 12 categorías", () => {
    expect(products.length).toBeGreaterThanOrEqual(100);
    expect(categories).toHaveLength(12);
  });

  it("no repite ids, nombres, descripciones ni fotos", () => {
    for (const key of ["id", "name", "description", "imageUrl"] as const) {
      expect(unique(products.map((p) => p[key]))).toBe(true);
    }
  });

  it("no tiene datos incompletos", () => {
    for (const product of products) {
      expect(product.price, product.name).toBeGreaterThan(0);
      expect(Number.isInteger(product.stock) && product.stock >= 0, product.name).toBe(true);
      expect(product.description.length, product.name).toBeGreaterThan(20);
      expect(Object.values(product.specs).every(Boolean), product.name).toBe(true);
    }
  });

  it("cada foto existe y tiene su crédito", () => {
    const credits = JSON.parse(readFileSync("public/catalog/credits.json", "utf8")) as { file: string; license: string }[];
    for (const product of products) {
      expect(existsSync(`public${product.imageUrl}`), product.imageUrl).toBe(true);
      expect(credits.find((c) => c.file === product.id)?.license, product.id).toBeTruthy();
    }
  });
});
