import type {
  Note,
  NoteCreate,
  NoteUpdate,
  NotesListResponse,
  SearchResult,
} from "@lumen/shared";

const BASE = "/api";

async function request<T>(
  path: string,
  init: RequestInit & { json?: unknown } = {},
): Promise<T> {
  const { json, headers, ...rest } = init;
  const res = await fetch(`${BASE}${path}`, {
    ...rest,
    headers: {
      "content-type": "application/json",
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : init.body,
  });

  if (!res.ok) {
    let message = `Request failed: ${res.status}`;
    try {
      const err = (await res.json()) as { message?: string; error?: string };
      message = err.message ?? err.error ?? message;
    } catch {
      // body wasn't JSON; keep default
    }
    throw new Error(message);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  health: () => request<{ ok: true; uptime: number }>("/health"),

  listNotes: (cursor?: string, limit = 50) => {
    const params = new URLSearchParams();
    if (cursor) params.set("cursor", cursor);
    params.set("limit", String(limit));
    return request<NotesListResponse>(`/notes?${params.toString()}`);
  },

  getNote: (id: string) => request<Note>(`/notes/${id}`),

  createNote: (input: NoteCreate) =>
    request<Note>("/notes", { method: "POST", json: input }),

  updateNote: (id: string, input: NoteUpdate) =>
    request<Note>(`/notes/${id}`, { method: "PATCH", json: input }),

  deleteNote: (id: string) =>
    request<void>(`/notes/${id}`, { method: "DELETE" }),

  clip: (url: string) =>
    request<Note>("/clip", { method: "POST", json: { url } }),

  search: (q: string, limit = 20) => {
    const params = new URLSearchParams({ q, limit: String(limit) });
    return request<{
      query: string;
      items: SearchResult[];
      took_ms: number;
    }>(`/search?${params.toString()}`);
  },
};
