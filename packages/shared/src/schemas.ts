import { z } from "zod";

export const SourceType = z.enum(["note", "clip", "voice"]);
export type SourceType = z.infer<typeof SourceType>;

export const NoteCreate = z.object({
  title: z.string().trim().max(280).optional(),
  body: z.string().min(1).max(200_000),
  sourceUrl: z.string().url().optional(),
  sourceType: SourceType.default("note"),
});
export type NoteCreate = z.infer<typeof NoteCreate>;

export const NoteUpdate = z.object({
  title: z.string().trim().max(280).nullable().optional(),
  body: z.string().min(1).max(200_000).optional(),
});
export type NoteUpdate = z.infer<typeof NoteUpdate>;

export const Note = z.object({
  id: z.string(),
  title: z.string().nullable(),
  body: z.string(),
  summary: z.string().nullable(),
  sourceUrl: z.string().nullable(),
  sourceType: SourceType,
  createdAt: z.number().int(),
  updatedAt: z.number().int(),
  enrichedAt: z.number().int().nullable(),
  tags: z.array(z.string()).default([]),
});
export type Note = z.infer<typeof Note>;

export const ClipInput = z.object({
  url: z.string().url(),
});
export type ClipInput = z.infer<typeof ClipInput>;

export const SearchQuery = z.object({
  q: z.string().trim().min(1).max(200),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type SearchQuery = z.infer<typeof SearchQuery>;

export const SearchResult = Note.extend({
  score: z.number(),
  snippet: z.string().nullable(),
});
export type SearchResult = z.infer<typeof SearchResult>;

export const NotesListQuery = z.object({
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});
export type NotesListQuery = z.infer<typeof NotesListQuery>;

export const NotesListResponse = z.object({
  items: z.array(Note),
  nextCursor: z.string().nullable(),
});
export type NotesListResponse = z.infer<typeof NotesListResponse>;
