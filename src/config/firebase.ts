import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics } from 'firebase/analytics';

// Firebase configuration
// For your own deployment: add these as environment variables in Vercel/Netlify dashboard
// or copy .env.example to .env.local and fill in your values from https://console.firebase.google.com/
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAe1Q0Ms1TSy8V0t1w6wSl4DhMiQoTMIJ0",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "yourbrand-8541a.firebaseapp.com",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "yourbrand-8541a",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "yourbrand-8541a.firebasestorage.app",
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "690249637732",
    appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:690249637732:web:c5e92ede9ebda729d56471",
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-3W6Y8CRJPG"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

export default app;
