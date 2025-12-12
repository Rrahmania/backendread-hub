import { pool } from "./src/config/database.js";
import readline from "readline";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function setAdminRole() {
  try {
    console.log("🔧 Set Admin Role - E-Read Hub\n");

    const email = await question("Masukkan email user yang akan dijadikan admin: ");

    if (!email) {
      console.log("❌ Email tidak boleh kosong");
      rl.close();
      return;
    }

    // Cari user berdasarkan email
    const userResult = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (userResult.rows.length === 0) {
      console.log(`❌ User dengan email "${email}" tidak ditemukan di database`);
      console.log("\nℹ️  User harus login minimal sekali agar data tersinkronisasi ke database");
      rl.close();
      return;
    }

    const user = userResult.rows[0];
    console.log(`\n✅ User ditemukan:`);
    console.log(`   - Email: ${user.email}`);
    console.log(`   - Username: ${user.username || "(belum diset)"}`);
    console.log(`   - Role saat ini: ${user.role}`);

    const confirm = await question("\nApakah Anda yakin ingin set user ini sebagai admin? (y/n): ");

    if (confirm.toLowerCase() !== "y") {
      console.log("❌ Dibatalkan");
      rl.close();
      return;
    }

    // Update role menjadi admin
    await pool.query(
      "UPDATE users SET role = $1 WHERE email = $2",
      ["admin", email]
    );

    console.log(`\n✅ Berhasil! User "${email}" sekarang adalah admin`);
    console.log("ℹ️  User perlu logout dan login ulang agar role baru aktif\n");

    rl.close();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    rl.close();
    process.exit(1);
  }
}

setAdminRole();