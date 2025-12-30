import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from "firebase/app";
import { getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCbod_xiR28HcLRBKcUfFVFaQ-bbUmsLFo",
  authDomain: "dermascan-61650.firebaseapp.com",
  projectId: "dermascan-61650",
  // THIS IS THE CORRECTED LINE - It now matches your google-services.json
  storageBucket: "dermascan-61650.firebasestorage.app",
  messagingSenderId: "1088919928349",
  appId: "1:1088919928349:web:a1b9088b3bc0a1725690f4",
  measurementId: "G-WQBBZZ9RW8"
};

// Initialize Firebase App
export const FIREBASE_APP = initializeApp(firebaseConfig);

// Initialize Auth with persistence
const auth = initializeAuth(FIREBASE_APP, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

export const FIREBASE_AUTH = auth;
export const FIREBASE_DB = getFirestore(FIREBASE_APP);
export const FIREBASE_STORAGE = getStorage(FIREBASE_APP);
