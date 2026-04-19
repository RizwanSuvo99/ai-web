import { MessageSquare } from "lucide-react";
import { ComingSoon } from "./coming-soon";

export function ChatView() {
  return (
    <ComingSoon
      icon={MessageSquare}
      title="Ask Lumen"
      pitch="Natural-language questions answered with streaming responses and inline citations back to your notes. Powered by Claude in Phase 2."
    />
  );
}
