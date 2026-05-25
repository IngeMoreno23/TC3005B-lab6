import { db } from "../../db/client.js";
import { generateEmbedding } from "../ollama/embeddings.js";

export async function retrieveChunks(query: string) {
    const embedding = await generateEmbedding(query);

    const result = await db.query(`
        SELECT
            id,
            content,
            metadata,
            embedding <=> $1 AS similarity
        FROM chunks
        ORDER BY similarity
        LIMIT 5;`,
        [
            JSON.stringify(embedding)
        ]
    );

    return result.rows;
}