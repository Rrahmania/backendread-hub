import express from "express";
import { pool } from "../config/database.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * ✅ GET Reading Progress untuk user tertentu
 */
router.get("/user", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.uid;

    const result = await pool.query(
      `SELECT rp.*, b.title, b.author, b.cover_path, b.category
       FROM reading_progress rp
       JOIN books b ON rp.book_id = b.id
       WHERE rp.user_id = $1
       ORDER BY rp.last_read_at DESC`,
      [userId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal mengambil reading progress" });
  }
});

/**
 * ✅ GET Reading Progress untuk buku tertentu
 */
router.get("/book/:bookId", authMiddleware, async (req, res) => {
  try {
    const { bookId } = req.params;
    const userId = req.user.uid;

    const result = await pool.query(
      `SELECT * FROM reading_progress WHERE book_id = $1 AND user_id = $2`,
      [bookId, userId]
    );

    if (result.rows.length === 0) {
      return res.json({ hasProgress: false, progress: null });
    }

    res.json({ hasProgress: true, progress: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal mengambil progress" });
  }
});

/**
 * ✅ POST/PUT Reading Progress (Create or Update)
 */
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { book_id, current_page, total_pages } = req.body;
    const userId = req.user.uid;

    // Validasi
    if (!book_id || !current_page || !total_pages) {
      return res.status(400).json({ message: "Data tidak lengkap" });
    }

    if (current_page < 1 || current_page > total_pages) {
      return res.status(400).json({ message: "Halaman tidak valid" });
    }

    // Hitung persentase
    const progress_percentage = ((current_page / total_pages) * 100).toFixed(2);

    // Check if progress exists
    const existingProgress = await pool.query(
      `SELECT * FROM reading_progress WHERE book_id = $1 AND user_id = $2`,
      [book_id, userId]
    );

    let result;
    if (existingProgress.rows.length > 0) {
      // Update existing progress
      result = await pool.query(
        `UPDATE reading_progress 
         SET current_page = $1, total_pages = $2, progress_percentage = $3, last_read_at = CURRENT_TIMESTAMP
         WHERE book_id = $4 AND user_id = $5
         RETURNING *`,
        [current_page, total_pages, progress_percentage, book_id, userId]
      );
    } else {
      // Create new progress
      result = await pool.query(
        `INSERT INTO reading_progress (user_id, book_id, current_page, total_pages, progress_percentage)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [userId, book_id, current_page, total_pages, progress_percentage]
      );
    }

    res.json({
      message: "Progress berhasil disimpan",
      progress: result.rows[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal menyimpan progress" });
  }
});

/**
 * ✅ DELETE Reading Progress
 */
router.delete("/book/:bookId", authMiddleware, async (req, res) => {
  try {
    const { bookId } = req.params;
    const userId = req.user.uid;

    const result = await pool.query(
      `DELETE FROM reading_progress WHERE book_id = $1 AND user_id = $2 RETURNING *`,
      [bookId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Progress tidak ditemukan" });
    }

    res.json({ message: "Progress berhasil dihapus" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal menghapus progress" });
  }
});

export default router;