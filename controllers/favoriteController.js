import { pool } from "../db.js";

// Tambah buku favorit
export const addFavorite = async (req, res) => {
  const { user_id, book_id } = req.body;
  try {
    await pool.query(
      "INSERT INTO user_favorites (user_id, book_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [user_id, book_id]
    );
    res.status(200).json({ message: "Buku ditambahkan ke favorit" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Hapus buku favorit
export const removeFavorite = async (req, res) => {
  const { user_id, book_id } = req.params;
  try {
    await pool.query(
      "DELETE FROM user_favorites WHERE user_id=$1 AND book_id=$2",
      [user_id, book_id]
    );
    res.status(200).json({ message: "Buku dihapus dari favorit" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Ambil semua favorit user
export const getFavorites = async (req, res) => {
  const { user_id } = req.params;
  try {
    const result = await pool.query(
      "SELECT b.* FROM user_favorites uf JOIN books b ON uf.book_id = b.id WHERE uf.user_id = $1",
      [user_id]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
