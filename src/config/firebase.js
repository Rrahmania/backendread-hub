import admin from "firebase-admin";
import fs from "fs";
import { fileURLToPath } from "url";
import path from "path";

// Baca service account JSON secara aman tanpa import assertion
const __dirname = path.dirname(fileURLToPath(import.meta.url));
let serviceAccount = null;
try {
  const jsonPath = new URL("./firebaseServiceAccount.json", import.meta.url);
  const raw = fs.readFileSync(jsonPath, "utf8");
  serviceAccount = JSON.parse(raw);
} catch (err) {
  console.warn("Gagal membaca firebaseServiceAccount.json:", err.message);
}

// Inisialisasi Firebase Admin
export function initFirebase() {
  if (!admin.apps.length) {
    const initOptions = serviceAccount
      ? { credential: admin.credential.cert(serviceAccount) }
      : {};
    admin.initializeApp(initOptions);
    console.log("Firebase Admin initialized");
  }
}

// Verifikasi token Firebase
export async function verifyFirebaseToken(token) {
  initFirebase(); // pastikan Firebase sudah di-init sebelum verifikasi
  return await admin.auth().verifyIdToken(token);
}
