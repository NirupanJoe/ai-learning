import { Router } from "express";
import pool from "../database/db.js";

const router = Router();

// Create user
router.post("/", async (req, res) => {
    try {
        const { name, email } = req.body;

        const query = `
            INSERT INTO users (name, email)
            VALUES ($1, $2)
            RETURNING *
        `;

        const { rows } = await pool.query(query, [
            name,
            email,
        ]);

        res.status(201).json(rows[0]);
    } catch (error) {
        res.status(500).json({
            error: error.message,
        });
    }
});

export default router;