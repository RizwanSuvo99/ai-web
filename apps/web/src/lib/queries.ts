import {
  useMutation,
  useQuery,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import type { NoteCreate, NoteUpdate } from "@lumen/shared";
import { api } from "./api";

export const notesKey = ["notes"] as const;
export const searchKey = (q: string) => ["search", q] as const;

export function useNotes() {
  return useQuery({
    queryKey: notesKey,
    queryFn: () => api.listNotes(undefined, 50),
    staleTime: 10_000,
  });
}

export function useSearch(query: string) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: searchKey(trimmed),
    queryFn: () => api.search(trimmed),
    enabled: trimmed.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 5_000,
  });
}

export function useCreateNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: NoteCreate) => api.createNote(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notesKey });
    },
  });
}

export function useUpdateNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: NoteUpdate }) =>
      api.updateNote(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notesKey });
    },
  });
}

export function useDeleteNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteNote(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notesKey });
    },
  });
}

export function useClip() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (url: string) => api.clip(url),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notesKey });
    },
  });
}
