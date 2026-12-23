import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../config/firebase";
import type { ProductInput } from "../types/product.types";
import { buildSearchTokens, normalize } from "../utils/search";
import { afterCatalogChange } from "./catalogSync";

const withIndexes = (input: ProductInput) => ({
  ...input,
  nameLower: normalize(input.name),
  searchTokens: buildSearchTokens(input.name, input.brand),
  updatedAt: serverTimestamp(),
});

async function insertProduct(input: ProductInput): Promise<void> {
  await addDoc(collection(db, "products"), {
    ...withIndexes(input),
    ratingSum: 0,
    ratingCount: 0,
    createdAt: serverTimestamp(),
  });
}

export const createProduct = (input: ProductInput) => afterCatalogChange(insertProduct(input));

export const updateProduct = (id: string, input: ProductInput) =>
  afterCatalogChange(updateDoc(doc(db, "products", id), withIndexes(input)));

export const deleteProduct = (id: string) => afterCatalogChange(deleteDoc(doc(db, "products", id)));
