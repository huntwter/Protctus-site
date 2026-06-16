import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAHlKQewz5Lw_2FCnPRk53ocPPvLkhtukU",
  projectId: "protctus-2cf6d",
  storageBucket: "protctus-2cf6d.firebasestorage.app",
  appId: "1:751398955223:android:f6026a267f2ad40979e892"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, "protctus");
