import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyBhOHWiDcmqw5b10u1ZSDLA0BmeiJbJ54I",
    authDomain: "studio-2738502652-3c90a.firebaseapp.com",
    databaseURL: "https://studio-2738502652-3c90a-default-rtdb.firebaseio.com",
    projectId: "studio-2738502652-3c90a",
    storageBucket: "studio-2738502652-3c90a.firebasestorage.app",
    messagingSenderId: "159238368948",
    appId: "1:159238368948:web:cf5d8311c94f1a18a531e1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export services
export const auth = getAuth(app);
export const db = getDatabase(app); // Realtime Database (legacy)
export const firestore = getFirestore(app); // Cloud Firestore
export const storage = getStorage(app);

export default app;
