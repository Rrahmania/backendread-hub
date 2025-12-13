import express from "express";
import { pool } from "../config/database.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

/**
 * ✅ GET Reviews untuk buku tertentu
 */
router.get("/book/:bookId", async (req, res) => {
  try {
    const { bookId } = req.params;
    
    // Get reviews dengan info user
    const reviewsResult = await pool.query(
      `SELECT r.*, u.username, u.email 
       FROM reviews r
       LEFT JOIN users u ON r.user_id = u.firebase_uid
       WHERE r.book_id = $1
       ORDER BY r.created_at DESC`,
      [bookId]
    );

    // Get rating statistics
    const statsResult = await pool.query(
      `SELECT * FROM book_ratings WHERE book_id = $1`,
      [bookId]
    );

    res.json({
      reviews: reviewsResult.rows,
      statistics: statsResult.rows[0] || {
        total_reviews: 0,
        average_rating: 0,
        five_star: 0,
        four_star: 0,
        three_star: 0,
        two_star: 0,
        one_star: 0
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal mengambil reviews" });
  }
});

/**
 * ✅ GET Review user untuk buku tertentu
 */
router.get("/book/:bookId/user", authMiddleware, async (req, res) => {
  try {
    const { bookId } = req.params;
    const userId = req.user.uid;

    const result = await pool.query(
      `SELECT * FROM reviews WHERE book_id = $1 AND user_id = $2`,
      [bookId, userId]
    );

    if (result.rows.length === 0) {
      return res.json({ hasReview: false, review: null });
    }

    res.json({ hasReview: true, review: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal mengambil review" });
  }
});

/**
 * ✅ POST/PUT Review (Create or Update)
 */
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { book_id, rating, review_text } = req.body;
    const userId = req.user.uid;

    // Validasi rating
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating harus antara 1-5" });
    }

    // Check if review exists
    const existingReview = await pool.query(
      `SELECT * FROM reviews WHERE book_id = $1 AND user_id = $2`,
      [book_id, userId]
    );

    let result;
    if (existingReview.rows.length > 0) {
      // Update existing review
      result = await pool.query(
        `UPDATE reviews 
         SET rating = $1, review_text = $2, updated_at = CURRENT_TIMESTAMP
         WHERE book_id = $3 AND user_id = $4
         RETURNING *`,
        [rating, review_text, book_id, userId]
      );
    } else {
      // Create new review
      result = await pool.query(
        `INSERT INTO reviews (user_id, book_id, rating, review_text)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [userId, book_id, rating, review_text]
      );
    }

    res.json({
      message: existingReview.rows.length > 0 ? "Review berhasil diupdate" : "Review berhasil ditambahkan",
      review: result.rows[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal menyimpan review" });
  }
});

/**
 * ✅ DELETE Review
 */
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.uid;
    const userRole = req.user.role || "user";

    let result;
    if (userRole === "admin") {
      // Admin dapat menghapus review manapun
      result = await pool.query(
        `DELETE FROM reviews WHERE id = $1 RETURNING *`,
        [id]
      );
    } else {
      // User hanya dapat menghapus review miliknya
      result = await pool.query(
        `DELETE FROM reviews WHERE id = $1 AND user_id = $2 RETURNING *`,
        [id, userId]
      );
    }

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Review tidak ditemukan" });
    }

    res.json({ message: "Review berhasil dihapus" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal menghapus review" });
  }
});

/**
 * ✅ PATCH Review (edit by owner or admin)
 */
router.patch("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, review_text } = req.body;
    const userId = req.user.uid;
    const userRole = req.user.role || "user";

    let result;
    if (userRole === "admin") {
      // Admin dapat mengupdate review manapun
      result = await pool.query(
        `UPDATE reviews SET rating = $1, review_text = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *`,
        [rating, review_text, id]
      );
    } else {
      // User hanya dapat mengupdate review miliknya
      result = await pool.query(
        `UPDATE reviews SET rating = $1, review_text = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 AND user_id = $4 RETURNING *`,
        [rating, review_text, id, userId]
      );
    }

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Review tidak ditemukan atau tidak punya izin" });
    }

    res.json({ message: "Review berhasil diupdate", review: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal mengupdate review" });
  }
});

export default router;
