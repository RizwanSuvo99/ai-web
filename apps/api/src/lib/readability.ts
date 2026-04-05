import { JSDOM } from "jsdom";
import { Readability } from "@mozilla/readability";
import { request } from "undici";

export type ExtractedArticle = {
  title: string | null;
  byline: string | null;
  excerpt: string | null;
  content: string;
  textContent: string;
  siteName: string | null;
  url: string;
};

const UA =
  "Mozilla/5.0 (LumenBot/0.1; +https://github.com/RizwanSuvo99/ai-web)";

export async function extractArticle(url: string): Promise<ExtractedArticle> {
  const res = await request(url, {
    method: "GET",
    headers: { "user-agent": UA, accept: "text/html,*/*" },
    maxRedirections: 5,
    bodyTimeout: 15_000,
    headersTimeout: 10_000,
  });

  if (res.statusCode >= 400) {
    throw Object.assign(new Error(`Fetch failed: ${res.statusCode}`), {
      statusCode: 502,
    });
  }

  const html = await res.body.text();
  const dom = new JSDOM(html, { url });
  const reader = new Readability(dom.window.document);
  const parsed = reader.parse();

  if (!parsed) {
    throw Object.assign(new Error("Could not extract readable content"), {
      statusCode: 422,
    });
  }

  return {
    title: parsed.title ?? null,
    byline: parsed.byline ?? null,
    excerpt: parsed.excerpt ?? null,
    content: parsed.content ?? "",
    textContent: parsed.textContent?.trim() ?? "",
    siteName: parsed.siteName ?? null,
    url,
  };
}
