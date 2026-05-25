#!/bin/sh

OLLAMA_HOST=0.0.0.0:11434 ollama serve &

sleep 10

ollama pull qwen3:8b
ollama pull nomic-embed-text

wait