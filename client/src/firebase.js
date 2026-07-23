// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "online-learning-platform-8b08c.firebaseapp.com",
  projectId: "online-learning-platform-8b08c",
  storageBucket: "online-learning-platform-8b08c.firebasestorage.app",
  messagingSenderId: "899977453851",
  appId: "1:899977453851:web:0ec53ccfb04a1cd30573be"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);