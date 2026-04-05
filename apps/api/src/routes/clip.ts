import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { ClipInput, Note } from "@lumen/shared";

import { getDb, rowToNote, type DbNoteRow } from "../db/index.js";
import { newId } from "../lib/ulid.js";
import { extractArticle } from "../lib/readability.js";

const ClipError = z.object({
  error: z.string(),
  message: z.string().optional(),
});

export const clipRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    "/",
    {
      schema: {
        body: ClipInput,
        response: { 201: Note, 422: ClipError, 502: ClipError },
      },
    },
    async (req, reply) => {
      const { url } = req.body;

      let article;
      try {
        article = await extractArticle(url);
      } catch (err) {
        const e = err as Error & { statusCode?: number };
        return reply
          .code(e.statusCode ?? 502)
          .send({ error: "clip_failed", message: e.message });
      }

      const now = Date.now();
      const id = newId();
      const title = article.title ?? new URL(url).hostname;
      const body = composeClipBody(article);

      getDb()
        .prepare(
          `INSERT INTO notes (id, title, body, source_url, source_type, created_at, updated_at)
           VALUES (?, ?, ?, ?, 'clip', ?, ?)`,
        )
        .run(id, title, body, url, now, now);

      const row = getDb()
        .prepare("SELECT * FROM notes WHERE id = ?")
        .get(id) as DbNoteRow;
      reply.code(201);
      return rowToNote(row, []);
    },
  );
};

function composeClipBody(a: {
  title: string | null;
  byline: string | null;
  siteName: string | null;
  textContent: string;
  url: string;
}): string {
  const header: string[] = [];
  if (a.title) header.push(`# ${a.title}`);
  const meta = [a.siteName, a.byline].filter(Boolean).join(" — ");
  if (meta) header.push(`_${meta}_`);
  header.push(`Source: <${a.url}>`);
  return `${header.join("\n\n")}\n\n${a.textContent}`;
}
