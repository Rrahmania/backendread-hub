import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./src/config/database.js";
import { initFirebase } from "./src/config/firebase.js";
import authRoutes from "./src/routes/authRoutes.js";
import booksRoutes from "./src/routes/booksRoutes.js";
import favoriteRoutes from "./src/routes/favorites.js";
import reviewsRoutes from "./src/routes/reviewsRoutes.js";
import progressRoutes from "./src/routes/progressRoutes.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/favorites", favoriteRoutes);
app.use("/api/reviews", reviewsRoutes);
app.use("/api/progress", progressRoutes);

// Init Firebase
initFirebase();

// Test DB connection
pool
  .query("SELECT NOW()")
  .then((res) => console.log("✅ Database terhubung:", res.rows[0].now))
  .catch((err) => console.error("❌ Database error:", err.message));

// Routes
app.use("/auth", authRoutes);
app.use("/books", booksRoutes);

// Root
app.get("/", (req, res) => {
  res.json({ message: "Backend e-read-hub berjalan ✅" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Global error:", err);
  res.status(500).json({ message: "Internal Server Error" });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
);
