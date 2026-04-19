import { Network } from "lucide-react";
import { ComingSoon } from "./coming-soon";

export function GraphView() {
  return (
    <ComingSoon
      icon={Network}
      title="Knowledge Graph"
      pitch="Force-directed view where edges are shared tags and high-cosine semantic similarity. Wired up once embeddings ship in Phase 2."
    />
  );
}
