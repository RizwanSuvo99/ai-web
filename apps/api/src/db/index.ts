import Database from "better-sqlite3";
import { readFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const DB_PATH = resolve(
  process.env.DATABASE_PATH ?? resolve(__dirname, "../../data/lumen.db"),
);

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    throw new Error("DB not initialized — call initDb() first");
  }
  return _db;
}

export function initDb(): Database.Database {
  if (_db) return _db;

  mkdirSync(dirname(DB_PATH), { recursive: true });

  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  const migrationPath = resolve(__dirname, "migrations/001_init.sql");
  const sql = readFileSync(migrationPath, "utf8");
  db.exec(sql);

  _db = db;
  return db;
}

export type DbNoteRow = {
  id: string;
  title: string | null;
  body: string;
  source_url: string | null;
  source_type: "note" | "clip" | "voice";
  summary: string | null;
  created_at: number;
  updated_at: number;
  enriched_at: number | null;
};

export function rowToNote(row: DbNoteRow, tags: string[] = []) {
  return {
    id: row.id,
    title: row.title,
    body: row.body,
    summary: row.summary,
    sourceUrl: row.source_url,
    sourceType: row.source_type,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    enrichedAt: row.enriched_at,
    tags,
  };
}

export function tagsForNote(noteId: string): string[] {
  const rows = getDb()
    .prepare(
      `SELECT t.name FROM tags t
       JOIN note_tags nt ON nt.tag_id = t.id
       WHERE nt.note_id = ? ORDER BY t.name`,
    )
    .all(noteId) as { name: string }[];
  return rows.map((r) => r.name);
}
