import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useMemo } from "react";

import { Layout } from "@/components/shell/layout";
import { CaptureModal } from "@/components/capture-modal";
import { useUi } from "@/store/ui";
import { useHotkey } from "@/hooks/use-hotkey";
import { InboxView } from "@/views/inbox";
import { LibraryView } from "@/views/library";
import { GraphView } from "@/views/graph";
import { ChatView } from "@/views/chat";

export function App() {
  const client = useMemo(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
    [],
  );

  return (
    <QueryClientProvider client={client}>
      <Shell />
      {import.meta.env.DEV && (
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      )}
    </QueryClientProvider>
  );
}

function Shell() {
  const view = useUi((s) => s.currentView);
  const toggleCapture = useUi((s) => s.toggleCapture);

  useHotkey({ key: "l", meta: true, shift: true }, toggleCapture);

  return (
    <Layout>
      {view === "inbox" && <InboxView />}
      {view === "library" && <LibraryView />}
      {view === "graph" && <GraphView />}
      {view === "chat" && <ChatView />}
      <CaptureModal />
    </Layout>
  );
}
