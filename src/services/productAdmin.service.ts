import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../config/firebase";
import type { ProductInput } from "../types/product.types";
import { buildSearchTokens, normalize } from "../utils/search";

const withIndexes = (input: ProductInput) => ({
  ...input,
  nameLower: normalize(input.name),
  searchTokens: buildSearchTokens(input.name, input.brand),
  updatedAt: serverTimestamp(),
});

export async function createProduct(input: ProductInput): Promise<void> {
  await addDoc(collection(db, "products"), {
    ...withIndexes(input),
    ratingSum: 0,
    ratingCount: 0,
    createdAt: serverTimestamp(),
  });
}

export const updateProduct = (id: string, input: ProductInput) =>
  updateDoc(doc(db, "products", id), withIndexes(input));

export const deleteProduct = (id: string) => deleteDoc(doc(db, "products", id));
