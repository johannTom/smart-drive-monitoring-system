// firebase.js
// This file exports both Firebase Client SDK (for auth) and Admin SDK (for server-side operations)

// ===== FIREBASE CLIENT SDK (for authentication) =====
const { initializeApp } = require("firebase/app");
const { getFirestore, doc, setDoc, collection, getDocs } = require("firebase/firestore");
const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } = require("firebase/auth");

// Your Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAs-PSt8PJwGyoM40wZoUQJ5FwyJz4nU1o",
    authDomain: "smart-drive-monitoring-system.firebaseapp.com",
    projectId: "smart-drive-monitoring-system",
    storageBucket: "smart-drive-monitoring-system.appspot.com",
    messagingSenderId: "149003861691",
    appId: "1:149003861691:web:4be269e9c49015f436b39e",
    measurementId: "G-PD6NMPD7CK"
};

// Initialize Firebase Client SDK
const app = initializeApp(firebaseConfig);
const dbClient = getFirestore(app);
const auth = getAuth(app);

// ===== FIREBASE ADMIN SDK (for server-side Firestore operations) =====
let dbAdmin = null;
let admin = null;
let FieldValue = null;

try {
    const adminSDK = require('firebase-admin');
    const path = require('path');
    const fs = require('fs');
    
    const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');
    
    // Only initialize admin SDK if service account file exists
    if (fs.existsSync(serviceAccountPath)) {
        const serviceAccount = require(serviceAccountPath);
        
        // Initialize Firebase Admin SDK
        if (!adminSDK.apps.length) {
            adminSDK.initializeApp({
                credential: adminSDK.credential.cert(serviceAccount),
            });
        }
        
        dbAdmin = adminSDK.firestore();
        FieldValue = adminSDK.firestore.FieldValue;
        admin = adminSDK;
        
        console.log('Firebase Admin SDK initialized successfully');
    } else {
        console.warn('serviceAccountKey.json not found. Admin SDK features will be disabled.');
        console.warn('To enable admin SDK, add serviceAccountKey.json to the backend-sdms directory.');
    }
} catch (error) {
    console.warn('Firebase Admin SDK initialization failed:', error.message);
    console.warn('Admin SDK features will be disabled. Client SDK will still work.');
}

// Export everything
// Note: 'db' refers to client SDK by default (for backward compatibility)
// Use 'dbAdmin' for admin SDK operations
module.exports = {
    // Client SDK exports
    db: dbClient,  // Default db (client SDK)
    dbClient: dbClient,  // Explicit client SDK
    auth,
    doc,
    setDoc,
    collection,
    getDocs,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    // Admin SDK exports (if available)
    dbAdmin: dbAdmin,
    FieldValue: FieldValue,
    admin: admin
};
