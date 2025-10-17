import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDRiqfEj_9muXueS-jzCwrhxomfobMi1RE",
  authDomain: "infost-app.firebaseapp.com",
  projectId: "infost-app",
  storageBucket: "infost-app.firebasestorage.app",
  messagingSenderId: "403908523013",
  appId: "1:403908523013:web:3a7d07ff7aa740425e586c",
  measurementId: "G-X30RFLGLQE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export default app;