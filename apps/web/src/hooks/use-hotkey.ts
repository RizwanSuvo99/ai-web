import { useEffect } from "react";

type Combo = {
  key: string;
  meta?: boolean;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
};

export function useHotkey(combo: Combo, handler: () => void) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const metaOrCtrl = combo.meta || combo.ctrl;
      const modOk = metaOrCtrl ? e.metaKey || e.ctrlKey : true;
      if (
        e.key.toLowerCase() === combo.key.toLowerCase() &&
        modOk &&
        (combo.shift ? e.shiftKey : !e.shiftKey || combo.shift === undefined) &&
        (combo.alt ? e.altKey : !e.altKey || combo.alt === undefined)
      ) {
        e.preventDefault();
        handler();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [combo.key, combo.meta, combo.ctrl, combo.shift, combo.alt, handler]);
}
