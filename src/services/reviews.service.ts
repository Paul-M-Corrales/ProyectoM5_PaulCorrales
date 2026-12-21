import { collection, limit, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { db } from "../config/firebase";
import type { Review } from "../types/review.types";
import { apiPost } from "./api.client";
import { toEntity } from "./mappers";

export function observeReviews(productId: string, onData: (r: Review[]) => void, onError: (e: Error) => void) {
  return onSnapshot(
    query(collection(db, "reviews"), where("productId", "==", productId), orderBy("createdAt", "desc"), limit(20)),
    (snapshot) => onData(snapshot.docs.map((d) => toEntity<Review>(d))),
    onError,
  );
}

export const sendReview = (productId: string, rating: number, comment: string) =>
  apiPost<{ ok: true }>("reviews", { productId, rating, comment });
