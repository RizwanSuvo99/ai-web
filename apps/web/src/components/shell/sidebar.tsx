import { Inbox, LayoutGrid, Network, MessageSquare, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { useUi, type View } from "@/store/ui";

type Item = {
  view: View;
  label: string;
  icon: typeof Inbox;
  hint?: string;
  available: boolean;
};

const ITEMS: Item[] = [
  { view: "inbox", label: "Inbox", icon: Inbox, available: true },
  { view: "library", label: "Library", icon: LayoutGrid, available: false, hint: "Phase 2" },
  { view: "graph", label: "Graph", icon: Network, available: false, hint: "Phase 2" },
  { view: "chat", label: "Ask Lumen", icon: MessageSquare, available: false, hint: "Phase 2" },
];

export function Sidebar() {
  const currentView = useUi((s) => s.currentView);
  const setView = useUi((s) => s.setView);

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-border-subtle bg-base/60 p-3 backdrop-blur-glass">
      <div className="mb-6 flex items-center gap-2 px-3 pt-3">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent shadow-glow">
          <Sparkles className="h-4 w-4 text-white" strokeWidth={2.4} />
        </span>
        <span className="text-base font-semibold tracking-tight text-text-primary">
          Lumen
        </span>
      </div>

      <nav className="flex flex-col gap-1">
        {ITEMS.map((item) => {
          const active = currentView === item.view;
          return (
            <button
              key={item.view}
              type="button"
              disabled={!item.available}
              onClick={() => item.available && setView(item.view)}
              className={cn(
                "group flex items-center justify-between rounded-card px-3 py-2 text-sm transition-all duration-lumen ease-lumen",
                active
                  ? "bg-glass text-text-primary shadow-soft"
                  : "text-text-secondary hover:bg-glass hover:text-text-primary",
                !item.available && "cursor-not-allowed opacity-50",
              )}
            >
              <span className="flex items-center gap-3">
                <item.icon
                  className={cn(
                    "h-4 w-4",
                    active ? "text-accent" : "text-text-muted",
                  )}
                />
                {item.label}
              </span>
              {item.hint && (
                <span className="rounded-full border border-border-subtle px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-text-muted">
                  {item.hint}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto rounded-card border border-border-subtle p-3 text-[11px] leading-relaxed text-text-muted">
        <div className="mb-1 flex items-center gap-1.5 font-mono uppercase tracking-wider text-text-secondary">
          <span className="h-1.5 w-1.5 animate-breathe rounded-full bg-accent" />
          local-first
        </div>
        Your notes never leave this device unless you say so.
      </div>
    </aside>
  );
}
