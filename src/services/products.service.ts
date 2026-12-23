import {
  collection, doc, getDocs, limit, onSnapshot, orderBy, query, startAfter, where,
  type QueryConstraint, type QueryDocumentSnapshot,
} from "firebase/firestore";
import { db } from "../config/firebase";
import type { CatalogFilters, Product } from "../types/product.types";
import { matchesSearch, queryToken } from "../utils/search";
import { toEntity } from "./mappers";

export const PAGE_SIZE = 24;
export type Cursor = QueryDocumentSnapshot | null;

const SORTS = {
  name: ["nameLower", "asc"],
  "price-asc": ["price", "asc"],
  "price-desc": ["price", "desc"],
} as const;

/** `size` permite releer de una vez todo lo que ya se mostró (por defecto, una página). */
export async function listProducts(filters: CatalogFilters, cursor: Cursor, size = PAGE_SIZE) {
  const token = queryToken(filters.search);
  const [field, direction] = SORTS[filters.sort];
  const constraints: QueryConstraint[] = [where("active", "==", true)];
  if (filters.categoryId) constraints.push(where("categoryId", "==", filters.categoryId));
  if (token) constraints.push(where("searchTokens", "array-contains", token));
  constraints.push(orderBy(field, direction));
  if (cursor) constraints.push(startAfter(cursor));
  constraints.push(limit(size + 1));

  const { docs } = await getDocs(query(collection(db, "products"), ...constraints));
  const page = docs.slice(0, size);
  return {
    items: page.map((d) => toEntity<Product>(d)).filter((p) => matchesSearch(p.searchTokens, filters.search)),
    cursor: page.at(-1) ?? null,
    hasMore: docs.length > size,
  };
}

export function observeProduct(
  id: string,
  onData: (product: Product | null) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    doc(db, "products", id),
    (snapshot) => onData(snapshot.exists() ? toEntity<Product>(snapshot) : null),
    onError,
  );
}

export function observeAllProducts(onData: (items: Product[]) => void, onError: (error: Error) => void) {
  return onSnapshot(
    query(collection(db, "products"), orderBy("nameLower"), limit(500)),
    (snapshot) => onData(snapshot.docs.map((d) => toEntity<Product>(d))),
    onError,
  );
}
