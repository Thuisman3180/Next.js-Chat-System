// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyDEkcZVfe_wBJF4iJHmoJydMg3gWG_yhlk",
    authDomain: "ditkoord-2c3e2.firebaseapp.com",
    projectId: "ditkoord-2c3e2",
    storageBucket: "ditkoord-2c3e2.firebasestorage.app",
    messagingSenderId: "865453394400",
    appId: "1:865453394400:web:5aac9f210ed86fe2f7c385"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);