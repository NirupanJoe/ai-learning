import { Router } from "express";

import {
    saveMemory,
    getMemories,
    deleteMemory,
} from "../services/memoryService.js";

const router = Router();

// Save memory
router.post("/:userId", async (req, res) => {
    try {
        const { userId } = req.params;
        const { category, content } = req.body;

        if (!content || typeof content !== "string") {
            return res.status(400).json({
                error: "Memory content is required",
            });
        }

        const memory = await saveMemory(
            userId,
            category || "general",
            content
        );

        res.status(201).json(memory);
    } catch (error) {
        res.status(500).json({
            error: error.message,
        });
    }
});

// Retrieve memories
router.get("/:userId", async (req, res) => {
    try {
        const memories = await getMemories(req.params.userId);

        res.json(memories);
    } catch (error) {
        res.status(500).json({
            error: error.message,
        });
    }
});

// Delete memory
router.delete("/:userId/:memoryId", async (req, res) => {
    try {
        const { userId, memoryId } = req.params;

        const deleted = await deleteMemory(userId, memoryId);

        if (!deleted) {
            return res.status(404).json({
                error: "Memory not found",
            });
        }

        res.json({
            message: "Memory deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            error: error.message,
        });
    }
});

export default router;