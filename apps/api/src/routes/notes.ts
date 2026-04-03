import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import {
  Note,
  NoteCreate,
  NoteUpdate,
  NotesListQuery,
  NotesListResponse,
} from "@lumen/shared";
import { z } from "zod";

import {
  getDb,
  rowToNote,
  tagsForNote,
  type DbNoteRow,
} from "../db/index.js";
import { newId } from "../lib/ulid.js";

const IdParam = z.object({ id: z.string().min(1) });
const ErrorBody = z.object({
  error: z.string(),
  message: z.string().optional(),
});

export const notesRoutes: FastifyPluginAsyncZod = async (app) => {
  // List with cursor pagination (cursor = last seen created_at as base36 string)
  app.get(
    "/",
    {
      schema: {
        querystring: NotesListQuery,
        response: { 200: NotesListResponse },
      },
    },
    async (req) => {
      const { cursor, limit } = req.query;
      const cursorTs = cursor ? Number.parseInt(cursor, 36) : Number.MAX_SAFE_INTEGER;

      const rows = getDb()
        .prepare(
          `SELECT * FROM notes WHERE created_at < ? ORDER BY created_at DESC LIMIT ?`,
        )
        .all(cursorTs, limit) as DbNoteRow[];

      const items = rows.map((r) => rowToNote(r, tagsForNote(r.id)));
      const last = rows[rows.length - 1];
      const nextCursor =
        rows.length === limit && last ? last.created_at.toString(36) : null;

      return { items, nextCursor };
    },
  );

  app.get(
    "/:id",
    {
      schema: {
        params: IdParam,
        response: { 200: Note, 404: ErrorBody },
      },
    },
    async (req, reply) => {
      const row = getDb()
        .prepare("SELECT * FROM notes WHERE id = ?")
        .get(req.params.id) as DbNoteRow | undefined;
      if (!row) return reply.code(404).send({ error: "not_found" });
      return rowToNote(row, tagsForNote(row.id));
    },
  );

  app.post(
    "/",
    {
      schema: {
        body: NoteCreate,
        response: { 201: Note },
      },
    },
    async (req, reply) => {
      const now = Date.now();
      const id = newId();
      const { title, body, sourceUrl, sourceType } = req.body;

      getDb()
        .prepare(
          `INSERT INTO notes (id, title, body, source_url, source_type, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          id,
          title ?? null,
          body,
          sourceUrl ?? null,
          sourceType,
          now,
          now,
        );

      const row = getDb()
        .prepare("SELECT * FROM notes WHERE id = ?")
        .get(id) as DbNoteRow;
      reply.code(201);
      return rowToNote(row, []);
    },
  );

  app.patch(
    "/:id",
    {
      schema: {
        params: IdParam,
        body: NoteUpdate,
        response: { 200: Note, 404: ErrorBody },
      },
    },
    async (req, reply) => {
      const row = getDb()
        .prepare("SELECT * FROM notes WHERE id = ?")
        .get(req.params.id) as DbNoteRow | undefined;
      if (!row) return reply.code(404).send({ error: "not_found" });

      const next = {
        title: req.body.title === undefined ? row.title : req.body.title,
        body: req.body.body ?? row.body,
        updated_at: Date.now(),
      };

      getDb()
        .prepare(
          `UPDATE notes SET title = ?, body = ?, updated_at = ? WHERE id = ?`,
        )
        .run(next.title, next.body, next.updated_at, row.id);

      const updated = getDb()
        .prepare("SELECT * FROM notes WHERE id = ?")
        .get(row.id) as DbNoteRow;
      return rowToNote(updated, tagsForNote(row.id));
    },
  );

  app.delete(
    "/:id",
    {
      schema: {
        params: IdParam,
        response: { 204: z.null(), 404: ErrorBody },
      },
    },
    async (req, reply) => {
      const result = getDb()
        .prepare("DELETE FROM notes WHERE id = ?")
        .run(req.params.id);
      if (result.changes === 0)
        return reply.code(404).send({ error: "not_found" });
      reply.code(204);
      return null;
    },
  );
};
