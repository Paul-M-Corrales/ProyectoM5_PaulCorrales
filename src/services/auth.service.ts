import {
  createUserWithEmailAndPassword, GoogleAuthProvider, onAuthStateChanged,
  signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile, type User,
} from "firebase/auth";
import { auth } from "../config/firebase";
import { passwordProblem } from "../utils/password";

export const observeSession = (callback: (user: User | null) => void) => onAuthStateChanged(auth, callback);

export async function register(name: string, email: string, password: string): Promise<User> {
  const problem = passwordProblem(password);
  if (problem) throw Object.assign(new Error(problem), { code: "auth/weak-password" });
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(user, { displayName: name });
  return user;
}

export async function login(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(auth, email, password);
}

export async function loginWithGoogle(): Promise<void> {
  await signInWithPopup(auth, new GoogleAuthProvider());
}

export const logout = () => signOut(auth);
