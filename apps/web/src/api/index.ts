import type { StreamChunk, Document, Chunk } from '../types';

const BASE = import.meta.env.VITE_API_BASE_URL || '/';

export async function* streamChat(message: string): AsyncGenerator<StreamChunk> {
    const res = await fetch(`${BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
    });
    if (!res.ok) throw new Error(`Chat error: ${res.status}`);

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        let index: number;

        while ((index = buffer.indexOf('\n')) >= 0) {
            const line = buffer.slice(0, index).trim();
            buffer = buffer.slice(index + 1);

            if (!line) continue;

            try {
                yield JSON.parse(line);
            } catch {
                console.warn('Bad chunk:', line);
            }
        }
    }

    if (buffer.trim()) {
        try {
            yield JSON.parse(buffer.trim()) as StreamChunk;
        } catch {
            yield { type: 'content', text: buffer.trim() };
        }
    }
}

export async function fetchDocuments(): Promise<Document[]> {
    const res = await fetch(`${BASE}/documents`);
    if (!res.ok) throw new Error('Failed to fetch documents');
    return res.json();
}

export async function fetchChunks(documentId: string): Promise<Chunk[]> {
    const res = await fetch(`${BASE}/documents/${documentId}/chunks`);
    if (!res.ok) throw new Error('Failed to fetch chunks');
    return res.json();
}

export async function ingestDocument(filename: string, content: string) {
    const res = await fetch(`${BASE}/ingest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename, content }),
    });
    if (!res.ok) throw new Error('Failed to ingest document');
    return res.json();
}