// firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDA8qelAuksAzXBNlHYvohofTuje5C3TdY",
    authDomain: "seasnavigatorcrm.firebaseapp.com",
    projectId: "seasnavigatorcrm",
    storageBucket: "seasnavigatorcrm.firebasestorage.app",
    messagingSenderId: "932113452379",
    appId: "1:932113452379:web:9b2f2a59a342fb376a9e7e"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export default app;