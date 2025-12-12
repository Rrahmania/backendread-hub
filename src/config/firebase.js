import admin from "firebase-admin";
import serviceAccount from "./firebaseServiceAccount.json" assert { type: "json" };

// Inisialisasi Firebase Admin
export function initFirebase() {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log("✅ Firebase Admin initialized");
  }
}

// Verifikasi token Firebase
export async function verifyFirebaseToken(token) {
  initFirebase(); // pastikan Firebase sudah di-init sebelum verifikasi
  return await admin.auth().verifyIdToken(token);
}
