export interface Product {
  id: string;
  name: string;
  nameLower: string;
  searchTokens: string[];
  brand: string;
  description: string;
  categoryId: string;
  /** Pesos argentinos, sin decimales. */
  price: number;
  stock: number;
  active: boolean;
  specs: Record<string, string>;
  imageUrl: string;
  ratingSum: number;
  ratingCount: number;
}

export type ProductInput = Omit<Product, "id" | "nameLower" | "searchTokens" | "ratingSum" | "ratingCount">;

export interface Category {
  id: string;
  name: string;
  order: number;
}

export type SortKey = "name" | "price-asc" | "price-desc";

export interface CatalogFilters {
  categoryId: string;
  search: string;
  sort: SortKey;
}
