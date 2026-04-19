import { useNotes, useSearch, useDeleteNote } from "@/lib/queries";
import { useUi } from "@/store/ui";
import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";
import { EmptyState } from "@/components/empty-state";
import { NoteList } from "@/components/note-list";

export function InboxView() {
  const searchQuery = useUi((s) => s.searchQuery).trim();
  const isSearching = searchQuery.length > 0;

  const notesQ = useNotes();
  const searchQ = useSearch(searchQuery);
  const del = useDeleteNote();

  if (isSearching) {
    if (searchQ.isLoading && !searchQ.data)
      return <LoadingState />;
    if (searchQ.isError)
      return (
        <ErrorState
          message={(searchQ.error as Error).message}
          onRetry={() => searchQ.refetch()}
        />
      );
    const results = searchQ.data?.items ?? [];
    if (results.length === 0)
      return (
        <EmptyState
          title={`Nothing for "${searchQuery}"`}
          body="Lumen searches title, body, and AI summaries. Try a different phrase, or capture something new."
        />
      );
    return (
      <div className="flex h-full flex-col">
        <SearchMeta
          query={searchQuery}
          count={results.length}
          tookMs={searchQ.data?.took_ms ?? 0}
        />
        <div className="flex-1 overflow-hidden">
          <NoteList
            items={results.map((r) => ({
              note: r,
              snippet: r.snippet,
            }))}
            onDelete={(id) => del.mutate(id)}
          />
        </div>
      </div>
    );
  }

  if (notesQ.isLoading) return <LoadingState />;
  if (notesQ.isError)
    return (
      <ErrorState
        message={(notesQ.error as Error).message}
        onRetry={() => notesQ.refetch()}
      />
    );

  const items = notesQ.data?.items ?? [];
  if (items.length === 0) return <EmptyState />;

  return (
    <NoteList
      items={items.map((n) => ({ note: n }))}
      onDelete={(id) => del.mutate(id)}
    />
  );
}

function SearchMeta({
  query,
  count,
  tookMs,
}: {
  query: string;
  count: number;
  tookMs: number;
}) {
  return (
    <div className="flex items-center justify-between border-b border-border-subtle bg-base/40 px-6 py-2 backdrop-blur-glass">
      <span className="text-[12px] text-text-secondary">
        {count} {count === 1 ? "result" : "results"} for{" "}
        <span className="font-mono text-text-primary">"{query}"</span>
      </span>
      <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
        FTS5 · {tookMs}ms
      </span>
    </div>
  );
}
