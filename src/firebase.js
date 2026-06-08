// Import the functions you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyB0qCUG6vjG_9CCqbhY33rPiSN8bX8CMWY",
  authDomain: "student-counseling-portal.firebaseapp.com",
  projectId: "student-counseling-portal",
  storageBucket: "student-counseling-portal.appspot.com",
  messagingSenderId: "805478754181",
  appId: "1:805478754181:web:306a0b26fbf139f56406ec",
  measurementId: "G-V9B57X7085"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firebase services
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
