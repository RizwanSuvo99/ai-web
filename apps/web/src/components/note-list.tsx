import { Virtuoso } from "react-virtuoso";
import type { Note } from "@lumen/shared";
import { NoteCard } from "./note-card";

type Item = { note: Note; snippet?: string | null };

export function NoteList({
  items,
  onDelete,
}: {
  items: Item[];
  onDelete?: (id: string) => void;
}) {
  return (
    <Virtuoso
      data={items}
      className="scrollbar-thin h-full"
      computeItemKey={(_, item) => item.note.id}
      itemContent={(_, item) => (
        <div className="px-6 pb-3 first:pt-6 last:pb-6">
          <NoteCard
            note={item.note}
            snippet={item.snippet ?? null}
            {...(onDelete ? { onDelete } : {})}
          />
        </div>
      )}
    />
  );
}
