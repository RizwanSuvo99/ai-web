import { create } from "zustand";

export type View = "inbox" | "library" | "graph" | "chat";

type UiState = {
  currentView: View;
  setView: (v: View) => void;

  captureOpen: boolean;
  openCapture: () => void;
  closeCapture: () => void;
  toggleCapture: () => void;

  searchQuery: string;
  setSearchQuery: (q: string) => void;

  selectedNoteId: string | null;
  selectNote: (id: string | null) => void;
};

export const useUi = create<UiState>((set) => ({
  currentView: "inbox",
  setView: (v) => set({ currentView: v }),

  captureOpen: false,
  openCapture: () => set({ captureOpen: true }),
  closeCapture: () => set({ captureOpen: false }),
  toggleCapture: () =>
    set((s) => ({ captureOpen: !s.captureOpen })),

  searchQuery: "",
  setSearchQuery: (q) => set({ searchQuery: q }),

  selectedNoteId: null,
  selectNote: (id) => set({ selectedNoteId: id }),
}));
