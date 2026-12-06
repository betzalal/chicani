// [SECCIÓN] Inicialización modular de Firebase Auth
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCOliz65NOanR15hnxUwhIeEB1bGo-ea38',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'chicani-4849e.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'chicani-4849e',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'chicani-4849e.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '376044544994',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:376044544994:web:670eee9bc177ca980e4fbb',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export const loginConGoogle = () => signInWithPopup(auth, googleProvider);
export const loginConCorreo = (email: string, pass: string) => signInWithEmailAndPassword(auth, email, pass);
export const registrarConCorreo = (email: string, pass: string) =>
  createUserWithEmailAndPassword(auth, email, pass);
export const cerrarSesionFirebase = () => signOut(auth);
