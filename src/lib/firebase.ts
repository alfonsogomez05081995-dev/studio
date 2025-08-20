import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyCi5YSlY3fr51lgbEtsGdR903MIZtWY0ZY",
  authDomain: "constrologix.firebaseapp.com",
  projectId: "constrologix",
  storageBucket: "constrologix.firebasestorage.app",
  messagingSenderId: "391433087986",
  appId: "1:391433087986:web:621092a26ca70f3ebd196b"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
