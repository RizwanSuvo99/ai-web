import { initDb, getDb } from "./db/index.js";
import { newId } from "./lib/ulid.js";

type Seed = {
  title: string;
  body: string;
  tags: string[];
  ageDays: number;
  sourceUrl?: string;
  sourceType?: "note" | "clip";
};

const SEEDS: Seed[] = [
  {
    title: "Why Raft beat Paxos in practice",
    body: `Paxos is mathematically elegant but a nightmare to implement correctly. Raft's contribution was *understandability* — leader election, log replication, and safety are kept separate. Most modern distributed databases (etcd, CockroachDB, TiKV) ship Raft, not Paxos. Lesson: **clarity is a feature**.`,
    tags: ["distributed-systems", "consensus", "papers"],
    ageDays: 28,
  },
  {
    title: "Bento layouts and the death of the centered hero",
    body: `Linear, Vercel, and Raycast have killed the centered single-column hero. The 2026 default is a 12-column bento grid: large card for the headline action, smaller cards for stats and social proof, a wide card for the demo. Each card has its own hierarchy. Whitespace is the new gradient.`,
    tags: ["design", "layout", "ux"],
    ageDays: 26,
  },
  {
    title: "CRDTs vs OT — what Figma actually does",
    body: `Operational Transform requires a central server to linearize ops. CRDTs are commutative by construction so they sync peer-to-peer. Figma uses neither in the textbook sense — it has a server but treats ops as commutative for most properties. The lesson is: pick the conflict model your *product* needs, not the one your textbook prefers.`,
    tags: ["distributed-systems", "realtime", "engineering"],
    ageDays: 25,
  },
  {
    title: "The 'Ask Lumen' interaction is the moat",
    body: `Storage is commodity. Editors are commodity. The differentiator is the *recall layer*. If I can ask "what did I think about WebRTC SFU architecture in March" and get a real, cited answer, the tool wins. That's the bet.`,
    tags: ["product", "lumen", "ai"],
    ageDays: 24,
  },
  {
    title: "Notes from 'A Philosophy of Software Design'",
    body: `Ousterhout's core thesis: complexity is incremental, so taste must be vigilant. Deep modules > shallow modules. Red flags: information leakage, temporal decomposition, pass-through methods. The chapter on comments is the most useful chapter on comments anyone has ever written.`,
    tags: ["books", "engineering", "design"],
    ageDays: 23,
  },
  {
    title: "FTS5 + sqlite-vec is a quietly insane combo",
    body: `One file. Full-text search via FTS5 (BM25 ranking). Vector search via sqlite-vec (k-NN over float arrays). Reciprocal rank fusion across the two gets you 80% of what people pay Pinecone for, with zero ops. SQLite is the unsung hero of local-first.`,
    tags: ["sqlite", "search", "engineering"],
    ageDays: 22,
  },
  {
    title: "Reciprocal Rank Fusion in 6 lines",
    body: `score(d) = Σ 1 / (k + rank_i(d))   for k=60.\n\nThat's it. Combine any number of rankers (BM25, vector cosine, freshness) without needing to normalize their scores. Robust to outliers. Ships in production search at most companies you've heard of.`,
    tags: ["search", "algorithms", "engineering"],
    ageDays: 21,
  },
  {
    title: "Inter Variable, weight 280, on near-black",
    body: `The trick to dark-mode display type isn't picking a font — it's picking a *weight* between regular and light (around 280–320) so glyphs don't bloom against the background. Use Inter Variable so you can dial it in without shipping an extra file.`,
    tags: ["typography", "design", "details"],
    ageDays: 20,
  },
  {
    title: "Why I stopped using Postgres for side projects",
    body: `Postgres is incredible. It's also a daemon, a port, a container, a backup strategy, and a thing that breaks at 2am. SQLite via better-sqlite3 is a single file that ships with the binary and runs faster for anything fewer than ~10k writes/sec. Use the right tool for the actual scale.`,
    tags: ["sqlite", "engineering", "opinions"],
    ageDays: 19,
  },
  {
    title: "Notes on 'Designing Data-Intensive Applications'",
    body: `Kleppmann's chapter on replication is the best 50 pages on distributed systems ever written for a non-academic audience. The diagram of leaderless replication with read repair finally made anti-entropy click for me.`,
    tags: ["books", "distributed-systems"],
    ageDays: 18,
  },
  {
    title: "RAG citations need to be inline, not footnoted",
    body: `If the chat answer says "[1]" and the source is at the bottom of the response, users don't read it. Inline pill chips that highlight the source on hover is the pattern. Perplexity nailed it. Copy that.`,
    tags: ["ai", "ux", "rag"],
    ageDays: 17,
  },
  {
    title: "Streaming responses change perceived latency",
    body: `A 4s response that streams feels faster than a 1.5s response that lands all at once. The eye reads as the tokens arrive. Always stream chat. Always.`,
    tags: ["ai", "ux", "performance"],
    ageDays: 16,
  },
  {
    title: "WebRTC SFU architecture — the napkin sketch",
    body: `Selective Forwarding Unit forwards encrypted RTP packets between peers without decoding. Server CPU stays low (no transcode), but you give up server-side recording quality control. Simulcast + temporal scalability makes the tradeoffs work in production. Reference: LiveKit's open-source SFU.`,
    tags: ["webrtc", "realtime", "architecture"],
    ageDays: 15,
  },
  {
    title: "Why local-first is a 2026 differentiator",
    body: `Three forces converging: regulators tightening on PII export, device storage going cheap, on-device inference catching up. The next class of productivity tools will run on your laptop with optional sync, not the other way around. Linear's offline mode is a preview of where everything is heading.`,
    tags: ["local-first", "trends", "product"],
    ageDays: 14,
  },
  {
    title: "Force-directed graphs lie, but usefully",
    body: `D3-force layouts have no inherent meaning — distance is whatever the simulation settled on. But humans read them as 'related = close,' so they communicate structure even when they shouldn't. Use them to *invite exploration*, not to answer questions.`,
    tags: ["data-viz", "design"],
    ageDays: 13,
  },
  {
    title: "Zustand > Redux for UI state",
    body: `90% of the cases people reach for Redux are UI state — modals open, current view, drag in progress. Zustand is 600 lines, has no providers, and supports slices for free. Use TanStack Query for server state. Stop conflating the two.`,
    tags: ["react", "engineering", "opinions"],
    ageDays: 12,
  },
  {
    title: "On not over-engineering the first version",
    body: `The fastest path to a great product is to ship the ugliest version of the right idea, then iterate on polish. Most failed products spent year one polishing the wrong idea. (Reminder to self.)`,
    tags: ["product", "lessons"],
    ageDays: 11,
  },
  {
    title: "Better SQLite WAL = quiet superpower",
    body: `WAL mode lets readers proceed during writes. For a local-first app where the UI is reading constantly while a worker writes embeddings, WAL is the difference between 'snappy' and 'janky.' Just turn it on. Always.`,
    tags: ["sqlite", "performance"],
    ageDays: 10,
  },
  {
    title: "Notes from 'The Design of Everyday Things'",
    body: `Norman's three layers — visceral, behavioral, reflective — map cleanly onto product design today. Visceral is the first impression. Behavioral is the daily-use ergonomics. Reflective is the story you tell yourself about owning it. Most apps only nail one.`,
    tags: ["books", "design"],
    ageDays: 9,
  },
  {
    title: "Embeddings drift; chunking strategy matters more",
    body: `People obsess over which embedding model to use. The bigger lever is *what you embed*. 512-token chunks with 50-token overlap, with the document title prepended, beats almost every alternative. Try that before swapping providers.`,
    tags: ["ai", "rag", "engineering"],
    ageDays: 8,
  },
  {
    title: "Command palettes are the new menu bar",
    body: `Linear, Raycast, Notion, Vercel — every serious app now has a ⌘+K. The pattern is: fuzzy-match recent commands first, then global commands, then content. The animation budget is ~120ms total for the open-and-results sequence.`,
    tags: ["ux", "patterns"],
    ageDays: 7,
  },
  {
    title: "On accent colors that aren't blue",
    body: `Every B2B SaaS picked a shade of blue and now they all look the same. Violet (#7c5cff) reads as electric without screaming. Pair it with a low-saturation near-black and it sings. Lumen's signature.`,
    tags: ["design", "color", "branding"],
    ageDays: 6,
  },
  {
    title: "Why streaming SSE > WebSocket for chat",
    body: `For one-way server→client streaming (LLM tokens), SSE is half the complexity of WebSockets and reconnects automatically. WebSockets win when you need bidirectional or binary frames. For Ask Lumen, SSE is correct.`,
    tags: ["engineering", "realtime", "ai"],
    ageDays: 5,
  },
  {
    title: "Measuring what users actually do, not what they say",
    body: `User interviews tell you what people *believe* about themselves. Analytics tells you what they *do*. Both lie in different ways — interviews about preferences, analytics about intent. Triangulate. Never ship from one alone.`,
    tags: ["product", "research"],
    ageDays: 3,
  },
  {
    title: "Lumen — initial scope",
    body: `Phase 1 (this week): capture, search, beautiful empty Inbox.\nPhase 2: embeddings + Ask Lumen.\nPhase 3: graph view, daily resurface, voice memos.\n\nDo NOT build phase 2 until phase 1 looks like a finished product.`,
    tags: ["lumen", "planning"],
    ageDays: 1,
  },
];

function run() {
  initDb();
  const db = getDb();

  console.log("Seeding Lumen with realistic notes…");

  const insertNote = db.prepare(
    `INSERT INTO notes (id, title, body, source_url, source_type, summary, created_at, updated_at, enriched_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const findTag = db.prepare("SELECT id FROM tags WHERE name = ?");
  const insertTag = db.prepare("INSERT INTO tags (name) VALUES (?)");
  const linkTag = db.prepare(
    "INSERT OR IGNORE INTO note_tags (note_id, tag_id, source) VALUES (?, ?, 'user')",
  );

  const tx = db.transaction(() => {
    db.exec(
      "DELETE FROM note_tags; DELETE FROM tags; DELETE FROM notes;",
    );

    const now = Date.now();
    for (const seed of SEEDS) {
      const id = newId();
      const ts = now - seed.ageDays * 24 * 60 * 60 * 1000;
      insertNote.run(
        id,
        seed.title,
        seed.body,
        seed.sourceUrl ?? null,
        seed.sourceType ?? "note",
        null,
        ts,
        ts,
        null,
      );
      for (const name of seed.tags) {
        let tagId = (findTag.get(name) as { id: number } | undefined)?.id;
        if (tagId === undefined) {
          const result = insertTag.run(name);
          tagId = Number(result.lastInsertRowid);
        }
        linkTag.run(id, tagId);
      }
    }
  });
  tx();

  const count = (db.prepare("SELECT COUNT(*) AS c FROM notes").get() as { c: number }).c;
  console.log(`Done. ${count} notes seeded.`);
}

run();
