export function chunkText(text: string, size = 500, overlap = 100): string[] {
    const chunks: string[] = [];

    for (let i = 0; i < text.length; i += size - overlap) {
        chunks.push(text.slice(i, i + size));
    }

    return chunks;
}