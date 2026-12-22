import type { Product, ProductInput } from "../types/product.types";
import { parseWholeNumber, type WholeNumber } from "./number-input";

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

export interface NumberFields { price: string; stock: string }
export type NumberErrors = Partial<Record<keyof NumberFields, string>>;

const REASONS = { negative: "no puede ser negativo", decimal: "no puede tener decimales", invalid: "debe ser un número entero" };

function numberProblem(label: "precio" | "stock", parsed: WholeNumber, min: number): string | null {
  if ("error" in parsed) return parsed.error === "empty" ? `Ingresá el ${label}.` : `El ${label} ${REASONS[parsed.error]}.`;
  return parsed.value < min ? `El ${label} debe ser mayor a cero.` : null;
}

/** Convierte el texto de precio y stock en números; recién acá se valida (vacío, signo, decimales, mínimos). */
export function parseNumberFields({ price, stock }: NumberFields):
  { values: { price: number; stock: number } } | { errors: NumberErrors } {
  const p = parseWholeNumber(price);
  const s = parseWholeNumber(stock);
  const errors: NumberErrors = {};
  const priceProblem = numberProblem("precio", p, 1);
  const stockProblem = numberProblem("stock", s, 0);
  if (priceProblem) errors.price = priceProblem;
  if (stockProblem) errors.stock = stockProblem;
  if ("value" in p && "value" in s && !priceProblem && !stockProblem) return { values: { price: p.value, stock: s.value } };
  return { errors };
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
