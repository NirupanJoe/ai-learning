
import { initChatModel } from "langchain";
import {
    HumanMessage,
    AIMessage,
    SystemMessage,
} from "@langchain/core/messages";

import pool from "../database/db.js";
import config from "../config/index.js";

const model = await initChatModel(config.llmModel, {
    modelProvider: config.llmModelProvider,
    apiKey: config.llmApiKey,
});

// Save message in PostgreSQL
export async function saveMessage(conversationId, role, content) {
    const query = `
        INSERT INTO messages
        (conversation_id, role, content)
        VALUES ($1, $2, $3)
        RETURNING *
    `;

    const { rows } = await pool.query(query, [
        conversationId,
        role,
        content,
    ]);

    return rows[0];
}

// Get previous conversation messages
async function getChatHistory(conversationId) {
    const query = `
        SELECT role, content
        FROM (
            SELECT id, role, content, created_at
            FROM messages
            WHERE conversation_id = $1
            ORDER BY created_at DESC, id DESC
            LIMIT 50
        ) history
        ORDER BY created_at ASC, id ASC
    `;

    const { rows } = await pool.query(query, [
        conversationId,
    ]);

    return rows.map((message) =>
        message.role === "human"
            ? new HumanMessage(message.content)
            : new AIMessage(message.content)
    );
}

// Main chat function
export async function sendMessage(
    userId,
    conversationId,
    userMessage
) {
    // 1. Check conversation ownership
    const { rowCount } = await pool.query(
        `SELECT id FROM conversations
         WHERE id = $1 AND user_id = $2`,
        [conversationId, userId]
    );

    if (!rowCount) {
        throw new Error("Conversation not found");
    }

    // 2. Retrieve previous messages
    const history = await getChatHistory(conversationId);

    // 3. Retrieve current user memories
    const { rows: memories } = await pool.query(
        `SELECT category, content
         FROM user_memories
         WHERE user_id = $1
         ORDER BY updated_at DESC
         LIMIT 20`,
        [userId]
    );

    const memoryContext = memories
        .map((item) => `${item.category}: ${item.content}`)
        .join("\n");

    // 4. Build prompt
    const systemMessage = new SystemMessage(`
        You are a helpful AI assistant.

        User memories:
        ${memoryContext || "No saved memories."}
    `);

    // 5. Call LangChain
    const response = await model.invoke([
        systemMessage,
        ...history,
        new HumanMessage(userMessage),
    ]);

    const aiResponse = typeof response.content === "string"
        ? response.content
        : JSON.stringify(response.content);

    // 6. Save request and response together
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        await client.query(
            `INSERT INTO messages
             (conversation_id, role, content)
             VALUES ($1, $2, $3), ($1, $4, $5)`,
            [
                conversationId,
                "human",
                userMessage,
                "assistant",
                aiResponse,
            ]
        );

        await client.query(
            `UPDATE conversations
             SET updated_at = NOW(),
                 title = CASE
                    WHEN title = 'New conversation'
                    THEN LEFT($2, 60)
                    ELSE title
                 END
             WHERE id = $1`,
            [conversationId, userMessage]
        );

        await client.query("COMMIT");
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }

    return aiResponse;
}
