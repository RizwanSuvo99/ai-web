import Fastify from "fastify";
import cors from "@fastify/cors";
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import { z } from "zod";

import { initDb } from "./db/index.js";
import { notesRoutes } from "./routes/notes.js";
import { clipRoutes } from "./routes/clip.js";
import { searchRoutes } from "./routes/search.js";

const PORT = Number(process.env.PORT ?? 3001);
const HOST = process.env.HOST ?? "127.0.0.1";

async function main() {
  initDb();

  const app = Fastify({
    logger: { level: process.env.LOG_LEVEL ?? "info" },
  }).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  await app.register(cors, {
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  });

  app.get(
    "/api/health",
    {
      schema: {
        response: {
          200: z.object({ ok: z.literal(true), uptime: z.number() }),
        },
      },
    },
    async () => ({ ok: true as const, uptime: process.uptime() }),
  );

  await app.register(notesRoutes, { prefix: "/api/notes" });
  await app.register(clipRoutes, { prefix: "/api/clip" });
  await app.register(searchRoutes, { prefix: "/api/search" });

  app.setErrorHandler((err, _req, reply) => {
    if (err.validation) {
      reply.code(400).send({ error: "validation", details: err.validation });
      return;
    }
    app.log.error(err);
    reply.code(err.statusCode ?? 500).send({
      error: err.name ?? "internal_error",
      message: err.message,
    });
  });

  try {
    await app.listen({ port: PORT, host: HOST });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

main();
