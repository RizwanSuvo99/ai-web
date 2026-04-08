/**
 * AI adapter — Phase 1 stub.
 *
 * Phase 1 ships zero live model calls. This module declares the surface
 * Phase 2 will fill in (auto-tagging, summaries, embeddings, RAG chat) so
 * downstream code can be written against stable types today.
 *
 * Provider: Anthropic for chat. Anthropic does not offer first-party
 * embeddings, so embed() will route to Voyage AI or OpenAI in Phase 2.
 */

export type EnrichmentResult = {
  summary: string;
  tags: string[];
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export interface AiClient {
  enrich(input: { title: string | null; body: string }): Promise<EnrichmentResult>;
  embed(text: string): Promise<Float32Array>;
  chat(messages: ChatMessage[], context: string[]): AsyncIterable<string>;
}

class StubAiClient implements AiClient {
  async enrich(): Promise<EnrichmentResult> {
    return { summary: "", tags: [] };
  }

  async embed(): Promise<Float32Array> {
    return new Float32Array(1536);
  }

  async *chat(): AsyncIterable<string> {
    yield "AI features arrive in Phase 2.";
  }
}

let _client: AiClient | null = null;

export function getAi(): AiClient {
  if (!_client) _client = new StubAiClient();
  return _client;
}
