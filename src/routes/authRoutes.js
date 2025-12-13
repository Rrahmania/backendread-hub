import express from "express";
import { pool } from "../config/database.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * Sinkron user Firebase → PostgreSQL
 */
router.post("/sync", authMiddleware, async (req, res) => {
  const { uid, email, name } = req.user;

  try {
    const query = `
      INSERT INTO users (firebase_uid, email, username)
      VALUES ($1, $2, $3)
      ON CONFLICT (firebase_uid)
      DO UPDATE SET email = EXCLUDED.email, username = EXCLUDED.username
      RETURNING *;
    `;

    const values = [uid, email || null, name || null];
    const result = await pool.query(query, values);

    res.json({
      message: "User synced ✅",
      user: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});

/**
 * GET current authenticated user's info (uid, email, name, role)
 */
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const { uid, email, name, role } = req.user;
    res.json({ uid, email, name, role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal mengambil data user" });
  }
});

export default router;
