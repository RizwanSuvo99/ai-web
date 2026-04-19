import type { LucideIcon } from "lucide-react";

export function ComingSoon({
  icon: Icon,
  title,
  pitch,
}: {
  icon: LucideIcon;
  title: string;
  pitch: string;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-lumen border border-border-subtle bg-elevated text-accent shadow-glow">
        <Icon className="h-5 w-5" />
      </div>
      <div className="max-w-md">
        <div className="mb-2 inline-block rounded-full border border-border-subtle px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-text-muted">
          Phase 2
        </div>
        <h2 className="mb-2 text-xl font-semibold tracking-tight text-text-primary">
          {title}
        </h2>
        <p className="text-sm leading-relaxed text-text-secondary">{pitch}</p>
      </div>
    </div>
  );
}
