import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB0SYPw8Xobtgyc0fw3-DkymQqlrnti8Fk",
  authDomain: "pharmacymanagement-93f9d.firebaseapp.com",
  projectId: "pharmacymanagement-93f9d",
  storageBucket: "pharmacymanagement-93f9d.firebasestorage.app",
  messagingSenderId: "336864465791",
  appId: "1:336864465791:web:beac22a02e16ac694a804a",
  measurementId: "G-205SY882H1"
};
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);