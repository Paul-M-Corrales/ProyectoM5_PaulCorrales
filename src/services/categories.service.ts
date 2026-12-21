import {
  collection, deleteDoc, doc, getDocs, limit, onSnapshot, orderBy, query, setDoc, where,
} from "firebase/firestore";
import { db } from "../config/firebase";
import type { Category } from "../types/product.types";

export function observeCategories(onData: (items: Category[]) => void, onError: (error: Error) => void) {
  return onSnapshot(
    query(collection(db, "categories"), orderBy("order")),
    (snapshot) => onData(snapshot.docs.map((d) => ({ ...(d.data() as Omit<Category, "id">), id: d.id }))),
    onError,
  );
}

export const saveCategory = ({ id, name, order }: Category) =>
  setDoc(doc(db, "categories", id), { name, order });

export async function deleteCategory(id: string): Promise<void> {
  const used = await getDocs(query(collection(db, "products"), where("categoryId", "==", id), limit(1)));
  if (!used.empty) throw new Error("La categoría tiene productos. Movelos antes de borrarla.");
  await deleteDoc(doc(db, "categories", id));
}
