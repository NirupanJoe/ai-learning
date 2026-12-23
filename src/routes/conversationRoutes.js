import { Router } from "express";
import pool from "../database/db.js";
import { sendMessage } from "../services/chatService.js";

const router = Router();

// Create conversation
router.post("/:userId", async (req, res) => {
    try {
        const { userId } = req.params;
        const { title } = req.body;

        const query = `
            INSERT INTO conversations (user_id, title)
            VALUES ($1, $2)
            RETURNING *
        `;

        const { rows } = await pool.query(query, [
            userId,
            title || "New conversation",
        ]);

        res.status(201).json(rows[0]);
    } catch (error) {
        res.status(500).json({
            error: error.message,
        });
    }
});

// Get all conversations for user
router.get("/:userId", async (req, res) => {
    try {
        const { rows } = await pool.query(
            `SELECT *
             FROM conversations
             WHERE user_id = $1
             ORDER BY updated_at DESC`,
            [req.params.userId]
        );

        res.json(rows);
    } catch (error) {
        res.status(500).json({
            error: error.message,
        });
    }
});

// Send message
router.post(
    "/:userId/:conversationId/messages",
    async (req, res) => {
        try {
            const { userId, conversationId } = req.params;
            const { message } = req.body;

            if (!message || typeof message !== "string") {
                return res.status(400).json({
                    error: "Message is required",
                });
            }

            const response = await sendMessage(
                userId,
                conversationId,
                message
            );

            res.json({
                conversationId,
                userMessage: message,
                aiResponse: response,
            });
        } catch (error) {
            res.status(500).json({
                error: error.message,
            });
        }
    }
);

// Get complete chat history
router.get(
    "/:userId/:conversationId/messages",
    async (req, res) => {
        try {
            const { userId, conversationId } = req.params;

            const query = `
                SELECT m.*
                FROM messages m
                JOIN conversations c
                    ON c.id = m.conversation_id
                WHERE c.id = $1 AND c.user_id = $2
                ORDER BY m.created_at ASC, m.id ASC
            `;

            const { rows } = await pool.query(query, [
                conversationId,
                userId,
            ]);

            res.json(rows);
        } catch (error) {
            res.status(500).json({
                error: error.message,
            });
        }
    }
);

export default router;