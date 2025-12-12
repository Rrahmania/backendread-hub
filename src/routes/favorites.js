import express from "express";
import { pool } from "../config/database.js";

const router = express.Router();

// Ambil semua favorit user
router.get("/:user_id", async (req, res) => {
  const { user_id } = req.params;
  try {
    const result = await pool.query(
      `SELECT b.id, b.title, b.author, b.category, b.cover_path, b.pdf_path
       FROM favorites f
       JOIN books b ON f.book_id = b.id
       WHERE f.user_id = $1`,
      [user_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal mengambil favorit" });
  }
});

// Tambah favorit
router.post("/", async (req, res) => {
  const { user_id, book_id } = req.body;
  try {
    await pool.query(
      `INSERT INTO favorites(user_id, book_id) VALUES($1, $2) ON CONFLICT (user_id, book_id) DO NOTHING`,
      [user_id, book_id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal menambahkan favorit" });
  }
});

// Hapus favorit
router.delete("/:user_id/:book_id", async (req, res) => {
  const { user_id, book_id } = req.params;
  try {
    await pool.query(
      `DELETE FROM favorites WHERE user_id = $1 AND book_id = $2`,
      [user_id, book_id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal menghapus favorit" });
  }
});

export default router;
