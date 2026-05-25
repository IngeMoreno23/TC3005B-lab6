import dotenv from "dotenv";
dotenv.config();

import Fastify from "fastify";
import cors from "@fastify/cors";
import { chatRoutes } from "./routes/chat.js";
import { ingestRoutes } from "./routes/ingest.js";
import { documentRoutes } from "./routes/documents.js";
import { env } from "./config/env.js";

const PORT = env.server.PORT || 3000;

const app = Fastify({
  logger: true,
});

const start = async () => {
  try {
    await app.register(cors, {
      origin: true, // Allow all origins
    });

    await app.register(chatRoutes);
    await app.register(ingestRoutes);
    await app.register(documentRoutes);

    app.get("/", async () => {
      return { hello: "world" };
    });

    await app.listen({
      port: PORT,
      host: "0.0.0.0",
    });

    console.log(`Server running on port ${PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();