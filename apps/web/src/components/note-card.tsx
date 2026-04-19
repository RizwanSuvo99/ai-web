import { motion } from "framer-motion";
import { Trash2, ExternalLink } from "lucide-react";
import type { Note } from "@lumen/shared";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type Props = {
  note: Note;
  snippet?: string | null;
  onDelete?: (id: string) => void;
};

export function NoteCard({ note, snippet, onDelete }: Props) {
  const reduced = useReducedMotion();
  const created = formatRelative(note.createdAt);
  const preview = snippet ?? makePreview(note.body);

  return (
    <motion.article
      whileHover={reduced ? undefined : { y: -2 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={cn(
        "group relative rounded-lumen border border-border-subtle bg-elevated/70 p-5 transition-shadow duration-lumen ease-lumen",
        "hover:border-border-strong hover:shadow-glow",
      )}
    >
      <header className="mb-2 flex items-start justify-between gap-3">
        <h3 className="line-clamp-2 text-[15px] font-medium leading-snug tracking-tight text-text-primary">
          {note.title || untitledFromBody(note.body)}
        </h3>
        <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-text-muted">
          {created}
        </span>
      </header>

      <p
        className="line-clamp-3 text-[13px] leading-relaxed text-text-secondary"
        // FTS5 snippet contains <mark> tags we want to render.
        dangerouslySetInnerHTML={{ __html: preview }}
      />

      <footer className="mt-3 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {note.sourceType === "clip" && note.sourceUrl && (
            <a
              href={note.sourceUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 rounded-full border border-border-subtle px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-text-muted transition-colors hover:border-border-strong hover:text-text-secondary"
            >
              <ExternalLink className="h-2.5 w-2.5" />
              {hostnameOf(note.sourceUrl)}
            </a>
          )}
          {note.tags.slice(0, 3).map((t) => (
            <span
              key={t}
              className="rounded-full border border-border-subtle px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-text-muted"
            >
              {t}
            </span>
          ))}
          {note.tags.length > 3 && (
            <span className="font-mono text-[10px] text-text-muted">
              +{note.tags.length - 3}
            </span>
          )}
        </div>

        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(note.id);
            }}
            aria-label="Delete note"
            className="rounded-md p-1 text-text-muted opacity-0 transition-opacity duration-lumen hover:text-rose-300 group-hover:opacity-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </footer>
    </motion.article>
  );
}

function makePreview(body: string): string {
  const stripped = body
    .replace(/^#+\s+/gm, "")
    .replace(/[*_`>]/g, "")
    .replace(/\[(.*?)\]\(.*?\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  return escapeHtml(stripped.slice(0, 240));
}

function untitledFromBody(body: string): string {
  const first = body.split("\n").find((l) => l.trim().length > 0) ?? "Untitled";
  return first.replace(/^#+\s+/, "").slice(0, 80);
}

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "link";
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatRelative(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  const w = Math.floor(d / 7);
  if (w < 5) return `${w}w ago`;
  return new Date(ts).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}
