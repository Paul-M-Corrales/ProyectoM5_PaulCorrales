import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../config/firebase";
import type { CartLine } from "../contexts/cart/cart.types";
import { sanitizeLines } from "../contexts/cart/cartReducer";

const GUEST_KEY = "tercer-mando:cart";

export function readGuestCart(): CartLine[] {
  try {
    return sanitizeLines(JSON.parse(localStorage.getItem(GUEST_KEY) ?? "[]"));
  } catch {
    return [];
  }
}

export const writeGuestCart = (lines: CartLine[]) => localStorage.setItem(GUEST_KEY, JSON.stringify(lines));

export const clearGuestCart = () => localStorage.removeItem(GUEST_KEY);

export async function readUserCart(uid: string): Promise<CartLine[]> {
  const snapshot = await getDoc(doc(db, "carts", uid));
  return sanitizeLines(snapshot.data()?.lines);
}

export const writeUserCart = (uid: string, lines: CartLine[]) =>
  setDoc(doc(db, "carts", uid), { lines, updatedAt: serverTimestamp() });
