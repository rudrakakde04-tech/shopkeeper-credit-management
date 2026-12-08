// firebase-config.js
const firebaseConfig = {
  apiKey: "AIzaSyCrB_ispw8InA52N_rzQZKn0eaXBbqxANw",
  authDomain: "shopkeeper-credit-management.firebaseapp.com",
  projectId: "shopkeeper-credit-management",
  storageBucket: "shopkeeper-credit-management.firebasestorage.app",
  messagingSenderId: "352525877463",
  appId: "1:352525877463:web:4ae06d88eddb61a04db092",
  measurementId: "G-5CDYKR9VE8"
};

// Initialize Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db = firebase.firestore();
