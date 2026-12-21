import { doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../config/firebase";
import type { UserProfile } from "../types/user.types";

const userRef = (uid: string) => doc(db, "users", uid);

export async function ensureProfile(uid: string, email: string, displayName: string): Promise<void> {
  const snapshot = await getDoc(userRef(uid));
  if (snapshot.exists()) return;
  await setDoc(userRef(uid), { email, displayName, role: "customer", createdAt: serverTimestamp() });
}

export function observeProfile(
  uid: string,
  onData: (profile: UserProfile) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    userRef(uid),
    (snapshot) => {
      if (snapshot.exists()) onData({ ...(snapshot.data() as Omit<UserProfile, "uid">), uid });
    },
    onError,
  );
}

export const updateDisplayName = (uid: string, displayName: string) =>
  updateDoc(userRef(uid), { displayName });
