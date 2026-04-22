import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "framer-motion";
import { Link2, Loader2, X } from "lucide-react";
import MDEditor from "@uiw/react-md-editor";
import { useEffect, useState } from "react";

import { useUi } from "@/store/ui";
import { useClip, useCreateNote } from "@/lib/queries";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

export function CaptureModal() {
  const open = useUi((s) => s.captureOpen);
  const close = useUi((s) => s.closeCapture);
  const reduced = useReducedMotion();

  const [body, setBody] = useState("");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [mode, setMode] = useState<"note" | "clip">("note");
  const [error, setError] = useState<string | null>(null);

  const createNote = useCreateNote();
  const clip = useClip();
  const submitting = createNote.isPending || clip.isPending;

  useEffect(() => {
    if (!open) {
      setBody("");
      setTitle("");
      setUrl("");
      setMode("note");
      setError(null);
    }
  }, [open]);

  async function submit() {
    setError(null);
    try {
      if (mode === "clip") {
        if (!url.trim()) return setError("Paste a URL to clip.");
        await clip.mutateAsync(url.trim());
      } else {
        if (!body.trim()) return setError("Write something to capture.");
        await createNote.mutateAsync({
          body: body.trim(),
          ...(title.trim() ? { title: title.trim() } : {}),
          sourceType: "note",
        });
      }
      close();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      void submit();
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={(v) => (v ? null : close())}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
              />
            </Dialog.Overlay>

            <Dialog.Content
              asChild
              onKeyDown={onKeyDown}
              onEscapeKeyDown={close}
            >
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="fixed left-1/2 top-[10%] z-50 flex max-h-[80vh] w-[min(720px,92vw)] -translate-x-1/2 flex-col overflow-hidden rounded-lumen border border-border-strong bg-elevated shadow-glow"
              >
                <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-3">
                  <Dialog.Title className="text-sm font-medium text-text-primary">
                    Capture to Lumen
                  </Dialog.Title>
                  <div className="flex items-center gap-1 rounded-card border border-border-subtle bg-glass p-0.5">
                    <ModeBtn
                      active={mode === "note"}
                      onClick={() => setMode("note")}
                    >
                      Note
                    </ModeBtn>
                    <ModeBtn
                      active={mode === "clip"}
                      onClick={() => setMode("clip")}
                    >
                      Clip URL
                    </ModeBtn>
                  </div>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close"
                      className="rounded-md p-1 text-text-muted transition-colors hover:text-text-primary"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Dialog.Close>
                </div>

                <div className="flex-1 overflow-y-auto p-5">
                  {mode === "note" ? (
                    <div className="flex flex-col gap-3">
                      <input
                        type="text"
                        autoFocus
                        placeholder="Title (optional)"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full rounded-card border border-border-subtle bg-base px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-border-strong focus:outline-none"
                      />
                      <div data-color-mode="dark" className="rounded-card border border-border-subtle bg-base">
                        <MDEditor
                          value={body}
                          onChange={(v) => setBody(v ?? "")}
                          height={320}
                          preview="edit"
                          visibleDragbar={false}
                          textareaProps={{
                            placeholder:
                              "What's on your mind? Markdown is welcome.",
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      <label className="flex items-center gap-2 rounded-card border border-border-subtle bg-base px-3 py-2 focus-within:border-border-strong">
                        <Link2 className="h-3.5 w-3.5 text-text-muted" />
                        <input
                          type="url"
                          autoFocus
                          placeholder="https://example.com/article"
                          value={url}
                          onChange={(e) => setUrl(e.target.value)}
                          className="flex-1 bg-transparent font-mono text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none"
                        />
                      </label>
                      <p className="font-mono text-[11px] leading-relaxed text-text-muted">
                        Lumen will fetch the page, strip nav and ads with
                        Mozilla Readability, and store a clean Markdown copy.
                      </p>
                    </div>
                  )}

                  {error && (
                    <p className="mt-3 font-mono text-[12px] text-rose-300">
                      {error}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-border-subtle px-5 py-3">
                  <span className="font-mono text-[11px] text-text-muted">
                    ⌘+Enter to save · Esc to dismiss
                  </span>
                  <div className="flex items-center gap-2">
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        className="rounded-card border border-border-subtle bg-glass px-3 py-1.5 text-[13px] text-text-secondary transition-colors hover:text-text-primary"
                      >
                        Cancel
                      </button>
                    </Dialog.Close>
                    <button
                      type="button"
                      onClick={() => void submit()}
                      disabled={submitting}
                      className="flex items-center gap-2 rounded-card bg-accent px-3.5 py-1.5 text-[13px] font-medium text-white shadow-glow transition-transform duration-lumen ease-lumen hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      Save
                    </button>
                  </div>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

function ModeBtn({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors ${
        active
          ? "bg-accent/15 text-accent"
          : "text-text-muted hover:text-text-secondary"
      }`}
    >
      {children}
    </button>
  );
}
