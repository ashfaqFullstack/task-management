import { auth } from "@/app/lib/firebase/firebase";
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail,
    type ActionCodeSettings,
    type User,
} from "firebase/auth";

export async function registerWithEmail(email: string, password: string) {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    return result.user;
}

export async function loginWithEmail(email: string, password: string) {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return result.user;
}

export async function logout() {
    await signOut(auth);
}

export async function sendPasswordReset(email: string, actionCodeSettings?: ActionCodeSettings) {
    await sendPasswordResetEmail(auth, email, actionCodeSettings);
}

export function subscribeAuthState(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
}
