import { FastifyInstance } from "fastify";
import { retrieveChunks } from "../services/rag/retrieval.js";
import { generateChatStream } from "../services/ollama/chat.js";

const sessions = new Map<string, { role: string; content: string }[]>();

export async function chatRoutes(fastify: FastifyInstance) {

    fastify.post("/chat", async (request: any, reply) => {
        const { message, sessionId } = request.body;

        // Preserve CORS and other headers already set by Fastify hooks/plugins.
        const existingHeaders = reply.getHeaders() as import("http").OutgoingHttpHeaders;
        reply.raw.writeHead(200, {
            ...existingHeaders,
            "Content-Type": "application/x-ndjson; charset=utf-8",
            "Transfer-Encoding": "chunked",
            "Connection": "keep-alive",
        });

        const chunks = await retrieveChunks(message);
        const context = chunks.map((c: any) => c.content).join("\n\n");

        const sid = sessionId || crypto.randomUUID();
        const history = sessions.get(sid) ?? [];

        const systemPrompt = `
You are a RAG assistant.
Use ONLY the provided context.
Context:
${context}

Answer the question: ${message}
`;

        history.push({ role: "user", content: message });

        const messages = [
            { role: "system", content: systemPrompt },
            ...history,
        ];

        const stream = await generateChatStream(messages as any);

        let assistantContent = "";

        try {
            for await (const chunk of stream) {
                const thinking = chunk.message?.thinking;
                const content = chunk.message?.content;

                if (thinking) {
                    reply.raw.write(JSON.stringify({ type: "thinking", text: thinking }) + "\n");
                }

                if (content) {
                    assistantContent += content;
                    reply.raw.write(JSON.stringify({ type: "content", text: content }) + "\n");
                }
            }
        } catch (err) {
            reply.raw.write(JSON.stringify({ type: "content", text: "Internal server error" }) + "\n");
        } finally {
            if (assistantContent) {
                history.push({ role: "assistant", content: assistantContent });
                sessions.set(sid, history);
            }
            reply.raw.end();
        }
    });

    fastify.get(
        "/chat/:sessionId",
        async (request: any, reply) => {
            const { sessionId } = request.params;
            const history = sessions.get(sessionId);
            if (!history) {
                return reply.status(404).send({ error: "Session not found" });
            }
            return { sessionId, messages: history };
        }
    );

    fastify.delete(
        "/chat/:sessionId",
        async (request: any, reply) => {
            const { sessionId } = request.params;
            sessions.delete(sessionId);
            return { ok: true };
        }
    );
}
