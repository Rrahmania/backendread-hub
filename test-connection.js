import { pool } from "./src/config/database.js";

async function testConnection() {
  try {
    console.log("🔄 Testing database connection...");

    // Test basic connection
    const timeResult = await pool.query("SELECT NOW()");
    console.log("✅ Database connected at:", timeResult.rows[0].now);

    // Check tables
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);
    
    console.log("\n📋 Available tables:");
    tablesResult.rows.forEach((row) => {
      console.log(`  - ${row.table_name}`);
    });

    // Count records
    const usersCount = await pool.query("SELECT COUNT(*) FROM users");
    const booksCount = await pool.query("SELECT COUNT(*) FROM books");
    const favoritesCount = await pool.query("SELECT COUNT(*) FROM favorites");

    console.log("\n📊 Record counts:");
    console.log(`  - Users: ${usersCount.rows[0].count}`);
    console.log(`  - Books: ${booksCount.rows[0].count}`);
    console.log(`  - Favorites: ${favoritesCount.rows[0].count}`);

    console.log("\n✅ Database connection test successful!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Connection test failed:", error.message);
    process.exit(1);
  }
}

testConnection();