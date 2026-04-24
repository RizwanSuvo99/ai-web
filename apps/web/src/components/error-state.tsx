import { AlertTriangle, RefreshCw } from "lucide-react";

export function ErrorState({
  title = "Something went sideways",
  message,
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="grid h-10 w-10 place-items-center rounded-full border border-border-strong bg-elevated text-amber-300">
        <AlertTriangle className="h-4 w-4" />
      </div>
      <div className="max-w-md">
        <h3 className="mb-1 text-base font-medium text-text-primary">{title}</h3>
        {message && (
          <p className="font-mono text-[12px] leading-relaxed text-text-muted">
            {message}
          </p>
        )}
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="flex items-center gap-2 rounded-card border border-border-subtle bg-glass px-3 py-1.5 text-[13px] text-text-primary transition-colors hover:border-border-strong"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try again
        </button>
      )}
    </div>
  );
}
