import { collection, deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../config/firebase";

export function observeFavorites(uid: string, onData: (ids: string[]) => void, onError: (e: Error) => void) {
  return onSnapshot(
    collection(db, "users", uid, "favorites"),
    (snapshot) => onData(snapshot.docs.map((d) => d.id)),
    onError,
  );
}

export function setFavorite(uid: string, productId: string, favorite: boolean): Promise<void> {
  const ref = doc(db, "users", uid, "favorites", productId);
  return favorite ? setDoc(ref, { createdAt: serverTimestamp() }) : deleteDoc(ref);
}
