import type { Product, ProductInput } from "../types/product.types";

export const emptyProduct: ProductInput = {
  name: "", brand: "", description: "", categoryId: "",
  price: 0, stock: 0, active: true, specs: {}, imageUrl: "",
};

export function toInput(product: Product): ProductInput {
  const { name, brand, description, categoryId, price, stock, active, specs, imageUrl } = product;
  return { name, brand, description, categoryId, price, stock, active, specs, imageUrl };
}

export const specsToText = (specs: Record<string, string>) =>
  Object.entries(specs).map(([k, v]) => `${k}: ${v}`).join("\n");

export function textToSpecs(text: string): Record<string, string> {
  return Object.fromEntries(
    text.split("\n").flatMap((line) => {
      const [key = "", ...rest] = line.split(":");
      const value = rest.join(":").trim();
      return key.trim() && value ? [[key.trim(), value]] : [];
    }),
  );
}

export function productError(input: ProductInput): string | null {
  if (input.name.trim().length < 3) return "Poné un nombre de al menos 3 letras.";
  if (input.brand.trim().length < 2) return "Falta la marca.";
  if (input.description.trim().length < 20) return "La descripción es muy corta.";
  if (!input.categoryId) return "Elegí una categoría.";
  if (!Number.isInteger(input.price) || input.price <= 0) return "El precio debe ser un entero mayor a cero.";
  if (!Number.isInteger(input.stock) || input.stock < 0) return "El stock debe ser un entero igual o mayor a cero.";
  if (!input.imageUrl) return "Subí una imagen.";
  return null;
}
