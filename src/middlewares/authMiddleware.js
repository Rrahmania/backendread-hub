import { verifyFirebaseToken } from "../config/firebase.js";
import { pool } from "../config/database.js";

export async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Token tidak ditemukan" });
  }

  const token = authHeader.split(" ")[1]; // Bearer <token>

  try {
    // Verifikasi token Firebase
    const decoded = await verifyFirebaseToken(token);

    // Ambil role user dari PostgreSQL
    const result = await pool.query(
      "SELECT role FROM users WHERE firebase_uid = $1",
      [decoded.uid]
    );

    req.user = {
      uid: decoded.uid,
      email: decoded.email,
      name: decoded.name || decoded.displayName || null,
      role: result.rows[0]?.role || "user", // default 'user'
    };

    next();
  } catch (error) {
    console.error("AuthMiddleware Error:", error);
    return res.status(401).json({ message: "Token tidak valid" });
  }
}
