import { LayoutGrid } from "lucide-react";
import { ComingSoon } from "./coming-soon";

export function LibraryView() {
  return (
    <ComingSoon
      icon={LayoutGrid}
      title="Library"
      pitch="Bento-grid card view of every note, filterable by tag and source. Lands in Phase 2 alongside the AI tagging pipeline."
    />
  );
}
