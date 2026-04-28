# Lumen

> An AI-powered, local-first knowledge OS. Capture anything in two seconds. Ask anything. See how your ideas connect.

Lumen is a private second brain. Notes, web clips, and (soon) voice memos live in a single SQLite file on your machine. The system understands what you save, links related ideas, and surfaces what you've forgotten — without sending your data anywhere unless you explicitly ask it to.

This repository is **Phase 1**: a complete capture + search + browsing experience. The AI features (auto-tagging, semantic search, Ask Lumen RAG, knowledge graph) are scaffolded behind a typed adapter and ship in Phase 2.

---

## Why this exists

The tools we use to think (Notes, Notion, bookmarks, browser tabs) are dumb storage. You can't ask "what did I read about distributed consensus last month?" and get a real answer. Search is keyword-based. Connections between ideas are manual. We collect 100+ ideas a week and lose 80% of them to bit-rot.

Lumen treats your knowledge as a structured, searchable, *understood* corpus — not a folder tree.

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│  React SPA (Vite + TS strict)                   │
│  - Zustand for UI state, TanStack Query for     │
│    server state — never conflated.              │
│  - Framer Motion micro-interactions             │
│  - react-virtuoso for large lists               │
└────────────────┬────────────────────────────────┘
                 │ REST (/api/*) — Vite dev proxy
┌────────────────▼────────────────────────────────┐
│  Fastify API (Node 20+, TS strict)              │
│  - Zod validates every request and response     │
│  - /api/notes   CRUD with cursor pagination     │
│  - /api/clip    fetch + Mozilla Readability     │
│  - /api/search  FTS5 keyword w/ BM25 ranking    │
│  - /api/health                                  │
└────────────────┬────────────────────────────────┘
                 │
   ┌─────────────┴──────────────┐
   ▼                            ▼
┌──────────┐              ┌────────────┐
│ SQLite   │              │ AI adapter │
│ (FTS5)   │              │ (stubbed,  │
│ via      │              │  Anthropic │
│ better-  │              │  in Phase  │
│ sqlite3  │              │  2)        │
└──────────┘              └────────────┘
```

The monorepo is wired with **Turborepo + pnpm workspaces**:

- `apps/web` — React UI
- `apps/api` — Fastify HTTP API
- `packages/shared` — Zod schemas + derived TS types, single source of truth

---

## Interesting decisions

A short list, since this is the section recruiters actually read.

**1. SQLite, not Postgres.** A side project that needs a database, a port, a daemon, a backup script, and a connection pool is a side project that doesn't get built. SQLite via `better-sqlite3` is one file, runs in-process, and ships FTS5 + (later) sqlite-vec out of the box. Choosing the right scale of tool is a design decision, not just an ops one.

**2. Schema-first contracts via Zod, end to end.** Every request and response is validated by the same Zod schema in `packages/shared`. The API derives Fastify types from those schemas; the web app derives TypeScript types from them. There is no manual type duplication and no `any` in the codebase.

**3. Zustand for UI state, TanStack Query for server state — never both.** Modals, current view, and search input live in Zustand. Notes, search results, and mutations live in TanStack Query. Conflating these is the most common React state mistake; keeping them separate makes optimistic updates trivial.

**4. Async enrichment is the right shape, even though Phase 1 has nothing to enrich.** The schema reserves `enriched_at` on notes. The frontend optimistically renders new notes immediately. When Phase 2 ships embeddings + summaries via a worker, the UI surface and database don't change — Phase 2 simply fills `enriched_at`.

**5. FTS5 first, hybrid later.** Phase 1 uses BM25 keyword ranking, which solves 80% of the search problem with zero ML. Phase 2 layers vector search on top and merges with reciprocal rank fusion. Shipping the cheaper half first keeps the project demonstrable.

**6. Local-first from day one.** No login, no cloud sync, no telemetry. Your data is in `apps/api/data/lumen.db`. Encryption-at-rest and optional CRDT sync are roadmap items, not retrofits.

**7. Design language treated as a feature, not a coat of paint.** Tokens live in CSS variables, Tailwind extends them, every component honors `prefers-reduced-motion`. The empty state is a hand-drawn SVG constellation, not a "no items found" placeholder.

---

## What's in the box (Phase 1)

- Notes CRUD with cursor pagination
- Web clipping via `@mozilla/readability` — paste a URL, get a clean Markdown note
- Hybrid-ready search (FTS5 keyword today, vector merge in Phase 2)
- Inbox with virtualized list (react-virtuoso)
- Capture modal with Markdown editor and `⌘+Shift+L` global hotkey
- Polished empty / loading / error states
- 25 hand-written seed notes about distributed systems, design, and books
- Dark-first design language with `#7c5cff` accent and bento-ready layout

## What's coming (Phase 2+)

- Anthropic Claude for Ask Lumen RAG with streaming + citations
- Embeddings via sqlite-vec for semantic search and graph edges
- Library bento-grid view, Knowledge Graph (React Flow / D3-force)
- Daily Resurface, Smart Collections, voice memo transcription
- Command palette (`⌘+K`)
- Optional CRDT sync via Yjs

---

## Run it locally

Prerequisites: **Node 20+** and **pnpm 10+**.

```bash
pnpm install
pnpm seed                  # 25 demo notes
pnpm dev                   # api on :3001, web on :5173
```

Open `http://localhost:5173`. Press `⌘+Shift+L` to capture.

### Sanity-check the API

```bash
curl localhost:3001/api/health
curl localhost:3001/api/notes
curl 'localhost:3001/api/search?q=raft'
curl -X POST localhost:3001/api/notes \
  -H 'content-type: application/json' \
  -d '{"body":"# hello world","sourceType":"note"}'
```

### Build

```bash
pnpm typecheck             # strict + noUncheckedIndexedAccess across all workspaces
pnpm build
```

---

## Project layout

```
ai-web/
├─ apps/
│  ├─ api/                  # Fastify, SQLite, FTS5, Readability
│  │  ├─ src/db/migrations/ # 001_init.sql
│  │  ├─ src/routes/        # notes, clip, search
│  │  ├─ src/lib/           # readability, ai (stub), ulid
│  │  └─ src/seed.ts
│  └─ web/                  # React + Vite + Tailwind
│     ├─ src/components/    # shell, capture-modal, note-card, states
│     ├─ src/views/         # inbox, library, graph, chat
│     ├─ src/lib/           # api client, TanStack Query hooks
│     ├─ src/store/ui.ts    # Zustand UI state
│     └─ src/styles/globals.css
└─ packages/shared/         # Zod schemas + TS types
```

---

## Performance notes (preliminary)

These are rough numbers from a MacBook Pro M1 with 25 seeded notes; will refresh once the corpus grows.

| Operation | p50 | p99 |
|---|---|---|
| `GET /api/notes` (50 items) | ~3ms | ~8ms |
| `GET /api/search?q=...` (FTS5) | ~1ms | ~4ms |
| `POST /api/notes` (write + FTS sync trigger) | ~2ms | ~6ms |
| Web bundle (gzipped) | TBD | TBD |
| Time-to-interactive | TBD | TBD |

---

## License

MIT.