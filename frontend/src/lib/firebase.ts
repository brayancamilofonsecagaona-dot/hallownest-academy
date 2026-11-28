import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";

const config = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

/** El login con Google solo se muestra si Firebase está configurado en el .env */
export const isGoogleEnabled = Boolean(config.apiKey && config.projectId);

let app: FirebaseApp | null = null;
const firebaseAuth = () => {
    app ??= initializeApp(config);
    return getAuth(app);
};

/** Abre el popup de Google y devuelve el ID token de Firebase para enviarlo a la API. */
export async function getGoogleIdToken(): Promise<string> {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
        const result = await signInWithPopup(firebaseAuth(), provider);
        return await result.user.getIdToken();
    } catch (error) {
        const code = (error as { code?: string }).code;
        if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
            throw new Error("Cerraste la ventana de Google antes de terminar.");
        }
        throw new Error("No se pudo iniciar sesión con Google.");
    }
}

export async function signOutGoogle() {
    if (isGoogleEnabled && app) await signOut(firebaseAuth());
}
