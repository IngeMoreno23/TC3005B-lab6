# Lab6 Chat IA

Chat **completamente local** con RAG, orquestado con Docker Compose

## Stack

+ **API**: Fastify
+ **Frontend**: Vite + React
+ **LLM local**: Ollama (modelo: qwen3:8b)
+ **Embedding model**: Ollama (modelo: nomic-embed-text)
+ **Vector DB**: PostgreSQL + pgvector
+ **Infra**: Docker Compose

## Funcionalidad básica
+ Enviar mensaje desde frontend
+ API genera embeddings
+ Recupera contexto desde pgvector
+ Consulta modelo en Ollama
+ Respuesta en streaming

## Cómo correr el proyecto

```bash
docker compose up --build
```

Todo se hostea localmente:

**Frontend**: http://localhost:5173   