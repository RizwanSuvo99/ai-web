import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useUi } from "@/store/ui";

const STARS = [
  { cx: 60, cy: 80, r: 1.6, d: 0 },
  { cx: 140, cy: 50, r: 1.2, d: 0.6 },
  { cx: 230, cy: 110, r: 1.8, d: 1.2 },
  { cx: 310, cy: 70, r: 1.0, d: 1.8 },
  { cx: 90, cy: 170, r: 1.4, d: 2.4 },
  { cx: 200, cy: 200, r: 2.0, d: 0.3 },
  { cx: 290, cy: 180, r: 1.2, d: 1.5 },
  { cx: 360, cy: 130, r: 1.5, d: 2.1 },
];

const EDGES: Array<[number, number]> = [
  [0, 1],
  [1, 3],
  [1, 5],
  [2, 5],
  [4, 5],
  [5, 6],
  [3, 7],
  [6, 7],
];

export function EmptyState({
  title = "Your second brain awaits",
  body = "Press ⌘+Shift+L to capture your first idea. Lumen will remember everything.",
}: {
  title?: string;
  body?: string;
}) {
  const reduced = useReducedMotion();
  const openCapture = useUi((s) => s.openCapture);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 px-6 text-center">
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
      >
        <svg
          width="420"
          height="240"
          viewBox="0 0 420 240"
          className="opacity-90"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="haze" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#7c5cff" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#7c5cff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="210" cy="120" rx="190" ry="100" fill="url(#haze)" />
          {EDGES.map(([a, b], i) => {
            const sa = STARS[a];
            const sb = STARS[b];
            if (!sa || !sb) return null;
            return (
              <line
                key={i}
                x1={sa.cx}
                y1={sa.cy}
                x2={sb.cx}
                y2={sb.cy}
                stroke="rgba(124,92,255,0.35)"
                strokeWidth="0.6"
                strokeDasharray="2 4"
              />
            );
          })}
          {STARS.map((s, i) => (
            <circle
              key={i}
              cx={s.cx}
              cy={s.cy}
              r={s.r}
              fill="#a78bfa"
              className={reduced ? "" : "animate-twinkle"}
              style={{ animationDelay: `${s.d}s` }}
            />
          ))}
        </svg>
      </motion.div>

      <div className="max-w-md">
        <h2 className="mb-2 text-lg font-medium tracking-tight text-text-primary">
          {title}
        </h2>
        <p className="text-sm leading-relaxed text-text-secondary">{body}</p>
      </div>

      <button
        type="button"
        onClick={openCapture}
        className="group flex items-center gap-2 rounded-card bg-accent px-3.5 py-2 text-sm font-medium text-white shadow-glow transition-transform duration-lumen ease-lumen hover:-translate-y-0.5"
      >
        <Sparkles className="h-3.5 w-3.5" />
        Capture your first idea
      </button>
    </div>
  );
}
