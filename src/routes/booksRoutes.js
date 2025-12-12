import express from "express";
import { pool } from "../config/database.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { adminOnly } from "../middlewares/adminMiddleware.js";

const router = express.Router();

/**
 * ✅ CREATE BOOK
 */
router.post("/", authMiddleware, adminOnly, async (req, res) => {
  const { title, author, category, cover_path, pdf_path } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO books
       (title, author, category, cover_path, pdf_path, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title, author, category, cover_path, pdf_path, req.user.uid]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal menambahkan buku" });
  }
});

/**
 * ✅ GET ALL BOOKS
 */
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM books ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil buku" });
  }
});

/**
 * ✅ GET BOOK BY ID
 */
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM books WHERE id = $1", [
      req.params.id,
    ]);

    if (!result.rows.length) {
      return res.status(404).json({ message: "Buku tidak ditemukan" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: "Error" });
  }
});

/**
 * ✅ UPDATE BOOK
 */
router.put("/:id", authMiddleware, adminOnly, async (req, res) => {
  const { title, author, category, cover_path, pdf_path } = req.body;

  try {
    const result = await pool.query(
      `UPDATE books 
       SET title = $1, author = $2, category = $3, 
           cover_path = $4, pdf_path = $5, updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING *`,
      [title, author, category, cover_path, pdf_path, req.params.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: "Buku tidak ditemukan" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal mengupdate buku" });
  }
});

/**
 * ✅ DELETE BOOK
 */
router.delete("/:id", authMiddleware, adminOnly, async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM books WHERE id = $1 RETURNING *", [req.params.id]);
    
    if (!result.rows.length) {
      return res.status(404).json({ message: "Buku tidak ditemukan" });
    }

    res.json({ message: "Buku berhasil dihapus ✅", book: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal menghapus buku" });
  }
});

export default router;
