import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { SearchQuery, SearchResult } from "@lumen/shared";

import {
  getDb,
  rowToNote,
  tagsForNote,
  type DbNoteRow,
} from "../db/index.js";

const SearchResponse = z.object({
  query: z.string(),
  items: z.array(SearchResult),
  took_ms: z.number(),
});

type FtsRow = DbNoteRow & {
  rank: number;
  snippet: string;
};

export const searchRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    "/",
    {
      schema: {
        querystring: SearchQuery,
        response: { 200: SearchResponse },
      },
    },
    async (req) => {
      const start = performance.now();
      const { q, limit } = req.query;

      const ftsQuery = toFtsQuery(q);

      const rows = getDb()
        .prepare(
          `SELECT n.*,
                  bm25(notes_fts) AS rank,
                  snippet(notes_fts, 2, '<mark>', '</mark>', '…', 16) AS snippet
             FROM notes_fts
             JOIN notes n ON n.id = notes_fts.note_id
            WHERE notes_fts MATCH ?
         ORDER BY rank
            LIMIT ?`,
        )
        .all(ftsQuery, limit) as FtsRow[];

      const items = rows.map((r) => ({
        ...rowToNote(r, tagsForNote(r.id)),
        // Lower bm25 = better match. Normalize to a positive 0-1 score.
        score: 1 / (1 + Math.abs(r.rank)),
        snippet: r.snippet,
      }));

      return {
        query: q,
        items,
        took_ms: Math.round(performance.now() - start),
      };
    },
  );
};

// Sanitize user input for FTS5: prefix-match each token, drop syntax chars.
function toFtsQuery(input: string): string {
  const tokens = input
    .replace(/["()*:+\-]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => `${t}*`);
  return tokens.length > 0 ? tokens.join(" ") : '""';
}
