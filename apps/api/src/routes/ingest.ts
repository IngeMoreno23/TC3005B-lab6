import { FastifyInstance } from "fastify";
import { ingestDocument } from "../services/rag/ingest.js";

export async function ingestRoutes(fastify: FastifyInstance) {

    fastify.post(
        "/ingest",
        async (request: any, reply: any) => {

            const { filename, content } = request.body;

            return ingestDocument(filename, content);
        }
    );
}