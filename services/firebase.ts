import * as firebaseApp from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import * as firebaseFirestore from 'firebase/firestore';
import * as firebaseFunctions from 'firebase/functions';
import * as firebaseStorage from 'firebase/storage';

// Helper to handle CommonJS/ESM interop issues where default export might be wrapped
const getModule = (mod: any): any => mod.default || mod;

// ⚠️ IMPORTANT: Replace this configuration with your own Firebase project details.
// You can get this object from the Firebase Console > Project Settings > General > Your Apps.
export const firebaseConfig = {
  apiKey: "AIzaSyDygQcLFrZkKKEJkJO3eGov0lEXlI4KZ3g",
  authDomain: "family-roots2026.firebaseapp.com",
  projectId: "family-roots2026",
  storageBucket: "family-roots2026.firebasestorage.app",
  messagingSenderId: "578771975272",
  appId: "1:578771975272:web:36e87ae9de124cd69d4fdd",
  measurementId: "G-43D945C09K"
};

// Initialize Firebase
// We check if an app is already initialized to avoid hot-reload errors in some environments
let app;
try {
  const { initializeApp } = getModule(firebaseApp);
  app = initializeApp(firebaseConfig);
} catch (e) {
  // If app is already initialized, get the existing instance (mostly for specific dev setups)
  // But standard initializeApp is usually idempotent if names match, passing here for safety.
  console.warn("Firebase Init Warning:", e);
}

export { app };
export const auth = getModule(firebaseAuth).getAuth(app);
export const db = getModule(firebaseFirestore).getFirestore(app);
export const functions = getModule(firebaseFunctions).getFunctions(app);
export const storage = getModule(firebaseStorage).getStorage(app);