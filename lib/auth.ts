import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
} from "firebase/auth";
import { auth } from "./firebase";

/* ---------------- SIGN UP ---------------- */

export function signup(email: string, password: string) {
  return createUserWithEmailAndPassword(auth, email, password);
}

/* ---------------- LOGIN ---------------- */

export async function login(email: string, password: string) {
  try {
    return await signInWithEmailAndPassword(auth, email, password);
  } catch (error: any) {
    const code = error?.code;

    if (code === "auth/user-not-found") {
      throw { code: "USER_NOT_FOUND" };
    }

    if (code === "auth/wrong-password") {
      throw { code: "WRONG_PASSWORD" };
    }

    if (code === "auth/invalid-email") {
      throw { code: "INVALID_EMAIL" };
    }

    throw { code: "GENERIC" };
  }
}

/* ---------------- LOGOUT ---------------- */

export function logout() {
  return signOut(auth);
}

/* ---------------- AUTH STATE ---------------- */

export function subscribeToAuthChanges(
  callback: (user: User | null) => void
) {
  return onAuthStateChanged(auth, callback);
}
