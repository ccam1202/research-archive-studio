import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBxMdr-eEIvLENx23di2h_WfYbiD9s-Rc4",
  authDomain: "research-archive-2026.firebaseapp.com",
  projectId: "research-archive-2026",
  storageBucket: "research-archive-2026.firebasestorage.app",
  messagingSenderId: "849183419189",
  appId: "1:849183419189:web:7543d17ce8c69827d2fa7c",
  measurementId: "G-8L8ZJDGY99",
};

export const ADMIN_EMAIL = 'ccam1202@gmail.com';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
