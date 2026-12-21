import type { Order } from "../../types/order.types";
import type { Category, Product } from "../../types/product.types";
import type { UserProfile } from "../../types/user.types";
import { buildSearchTokens, normalize } from "../../utils/search";

export function makeProduct(overrides: Partial<Product> = {}): Product {
  const name = overrides.name ?? "Teclado Boreal K75";
  return {
    id: "p1", name, nameLower: normalize(name), searchTokens: buildSearchTokens(name), brand: "Boreal",
    description: "Teclado mecánico compacto con switches lineales.", categoryId: "teclados", price: 89000,
    stock: 4, active: true, specs: { Formato: "75 %" }, imageUrl: "/img.webp", ratingSum: 0, ratingCount: 0,
    ...overrides,
  };
}

export const categories: Category[] = [
  { id: "teclados", name: "Teclados", order: 1 },
  { id: "mouse", name: "Mouse", order: 2 },
];

export const customer: UserProfile = { uid: "u1", email: "ana@test.dev", displayName: "Ana", role: "customer" };
export const admin: UserProfile = { uid: "a1", email: "admin@test.dev", displayName: "Admin", role: "admin" };

export function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: "o1", userId: "u1", userEmail: "ana@test.dev", status: "pending", total: 89000,
    items: [{ productId: "p1", name: "Teclado Boreal K75", imageUrl: "", price: 89000, quantity: 1 }],
    shipping: { fullName: "Ana Paz", address: "Calle 1", city: "Salta", postalCode: "4400" },
    createdAt: new Date("2026-12-01T12:00:00Z"),
    ...overrides,
  };
}
