import { Timestamp, type DocumentData, type DocumentSnapshot } from "firebase/firestore";

export function toEntity<T>(snapshot: DocumentSnapshot<DocumentData>): T {
  const data = snapshot.data({ serverTimestamps: "estimate" }) ?? {};
  const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(0);
  return { ...data, createdAt, id: snapshot.id } as T;
}
