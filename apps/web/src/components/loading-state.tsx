export function LoadingState() {
  return (
    <div className="flex flex-col gap-3 p-6">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-card border border-border-subtle bg-elevated/60 p-4"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <div className="mb-3 h-3 w-2/5 rounded bg-glass" />
          <div className="mb-2 h-2 w-full rounded bg-glass" />
          <div className="h-2 w-4/5 rounded bg-glass" />
        </div>
      ))}
    </div>
  );
}
