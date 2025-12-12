import { pool } from "./src/config/database.js";
import admin from "firebase-admin";
import { initFirebase } from "./src/config/firebase.js";

// Inisialisasi Firebase
initFirebase();

async function createAdminAccount() {
  try {
    console.log("🔧 Membuat Akun Admin - E-Read Hub\n");

    const adminEmail = "admin@ereadhub.com";
    const adminPassword = "admin123";

    // 1. Buat user di Firebase Authentication
    console.log("📝 Membuat user di Firebase...");
    let firebaseUser;
    
    try {
      firebaseUser = await admin.auth().createUser({
        email: adminEmail,
        password: adminPassword,
        displayName: "Admin E-Read Hub",
      });
      console.log("✅ User Firebase berhasil dibuat");
    } catch (error) {
      if (error.code === "auth/email-already-exists") {
        console.log("ℹ️  User Firebase sudah ada, mengambil data...");
        firebaseUser = await admin.auth().getUserByEmail(adminEmail);
      } else {
        throw error;
      }
    }

    // 2. Simpan ke database PostgreSQL dengan role admin
    console.log("💾 Menyimpan ke database PostgreSQL...");
    
    const query = `
      INSERT INTO users (firebase_uid, email, username, role)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (firebase_uid)
      DO UPDATE SET 
        email = EXCLUDED.email,
        username = EXCLUDED.username,
        role = EXCLUDED.role
      RETURNING *;
    `;

    const values = [
      firebaseUser.uid,
      adminEmail,
      "Admin E-Read Hub",
      "admin"
    ];

    const result = await pool.query(query, values);
    const user = result.rows[0];

    console.log("\n✅ Akun admin berhasil dibuat!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📧 Email    : " + adminEmail);
    console.log("🔑 Password : " + adminPassword);
    console.log("👤 Role     : " + user.role);
    console.log("🆔 UID      : " + user.firebase_uid);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("\n⚠️  PENTING:");
    console.log("1. Simpan kredensial ini di tempat aman");
    console.log("2. Ganti password setelah login pertama kali");
    console.log("3. Login di aplikasi dengan kredensial di atas\n");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

createAdminAccount();