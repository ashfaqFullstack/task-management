// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
console.log(process.env.API_KEY)

const firebaseConfig = {
    apiKey: "AIzaSyCVlnes4_Uhmki_YEMxA4m30-Lypy7zmfU",
    authDomain: "task-management-d7ef7.firebaseapp.com",
    projectId: "task-management-d7ef7",
    storageBucket: "task-management-d7ef7.appspot.com",
    messagingSenderId: "1051234567890",
    appId: "1:1051234567890:web:abcdef1234567890"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;