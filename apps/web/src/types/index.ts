export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  streaming?: boolean;
}

export type StreamChunk =
  | { type: 'thinking'; text: string }
  | { type: 'content'; text: string };

export interface Document {
  id: string;
  filename: string;
  content: string;
  created_at: string;
}

export interface Chunk {
  id: string;
  document_id: string;
  content: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}
