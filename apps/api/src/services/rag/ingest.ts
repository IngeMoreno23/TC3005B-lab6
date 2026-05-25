import { v4 as uuid } from "uuid";
import { db } from "../../db/client.js";
import { chunkText } from "./chunking.js";
import { generateEmbedding } from "../ollama/embeddings.js";

export async function ingestDocument(filename: string, content: string) {
    const documentId = uuid();

    await db.query(`
        INSERT INTO documents(
            id,
            filename,
            content
        )
        VALUES($1, $2, $3);`,
        [
            documentId,
            filename,
            content
        ]
    );

    const chunks = chunkText(content);

    for (const chunk of chunks) {
        const embedding = await generateEmbedding(chunk);

        await db.query(`
            INSERT INTO chunks(
                id,
                document_id,
                content,
                embedding,
                metadata
            )
            VALUES($1, $2, $3, $4, $5);`,
            [
                uuid(),
                documentId,
                chunk,
                JSON.stringify(embedding),
                JSON.stringify({})
            ]
        );
    }

    return {
        documentId,
        chunkCount: chunks.length
    };
}