import { ollama } from "./client.js";

export async function generateChatStream(messages: { role: string; content: string }[]) {
    return ollama.chat({
        model: "qwen3:8b",
        stream: true,
        messages: messages as any,
    });
}
