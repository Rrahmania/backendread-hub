import { pool } from "./src/config/database.js";
import fs from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function setupDatabase() {
  try {
    console.log("🔄 Menghubungkan ke database...");

    // Baca file SQL
    const sqlPath = join(__dirname, "init-db.sql");
    const sql = fs.readFileSync(sqlPath, "utf8");

    // Eksekusi SQL
    await pool.query(sql);

    console.log("✅ Database berhasil diinisialisasi!");
    console.log("✅ Tabel users, books, dan favorites telah dibuat");

    // Test query
    const result = await pool.query("SELECT NOW()");
    console.log("✅ Koneksi database aktif:", result.rows[0].now);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error setup database:", error.message);
    process.exit(1);
  }
}

setupDatabase();