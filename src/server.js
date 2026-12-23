import "dotenv/config";
import express from "express";

import pool from "./database/db.js";

import userRoutes from "./routes/userRoutes.js";
import conversationRoutes from "./routes/conversationRoutes.js";
import memoryRoutes from "./routes/memoryRoutes.js";

const app = express();

app.use(express.json());

// Health check
app.get("/", (req, res) => {
    res.json({
        message: "AI API is running",
    });
});

// API routes
app.use("/api/users", userRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/memories", memoryRoutes);

// Start server after checking database connection
const PORT = process.env.PORT || 3000;

try {
    await pool.query("SELECT 1");

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
} catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
}