import { FastifyInstance } from "fastify";
import { db } from "../db/client.js";

export async function documentRoutes(fastify: FastifyInstance) {

    fastify.get(
        "/documents",
        async () => {

            const result = await db.query(`
                SELECT *
                FROM documents
                ORDER BY created_at DESC;`);

            return result.rows;
        }
    );

    fastify.get(
        "/documents/:id/chunks",
        async (request: any) => {

            const result = await db.query(`
                SELECT *
                FROM chunks
                WHERE document_id = $1;`,
                [request.params.id]
            );

            return result.rows;
        }
    );
}