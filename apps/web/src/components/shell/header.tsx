import { Search, Plus, Command } from "lucide-react";
import { useUi } from "@/store/ui";

export function Header() {
  const searchQuery = useUi((s) => s.searchQuery);
  const setSearchQuery = useUi((s) => s.setSearchQuery);
  const openCapture = useUi((s) => s.openCapture);

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border-subtle bg-base/60 px-5 backdrop-blur-glass">
      <label className="flex flex-1 items-center gap-2 rounded-card border border-border-subtle bg-glass px-3 py-1.5 transition-all duration-lumen ease-lumen focus-within:border-border-strong focus-within:shadow-glow">
        <Search className="h-3.5 w-3.5 text-text-muted" />
        <input
          type="text"
          placeholder="Search your second brain…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 bg-transparent font-mono text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none"
        />
        <kbd className="hidden items-center gap-0.5 rounded-md border border-border-subtle px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-text-muted sm:inline-flex">
          <Command className="h-2.5 w-2.5" /> K
        </kbd>
      </label>

      <button
        type="button"
        onClick={openCapture}
        className="group flex items-center gap-2 rounded-card bg-accent px-3 py-1.5 text-[13px] font-medium text-white shadow-glow transition-transform duration-lumen ease-lumen hover:-translate-y-0.5"
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={2.6} />
        <span>Capture</span>
        <kbd className="ml-1 rounded-md border border-white/30 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white/80">
          ⌘⇧L
        </kbd>
      </button>
    </header>
  );
}
