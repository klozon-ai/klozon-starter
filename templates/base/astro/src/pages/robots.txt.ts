import type { APIRoute } from "astro";
import { absoluteUrl } from "../lib/seo";

const AI_CRAWLERS = [
  "GPTBot",
  "ChatGPT-User",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
] as const;

export const GET: APIRoute = ({ site }) => {
  const sitemapUrl = absoluteUrl("/sitemap-index.xml", site);
  const llmsUrl = absoluteUrl("/llms.txt", site);

  const lines = [
    "# Robots policy for search engines (SEO) and AI crawlers (GEO)",
    "User-agent: *",
    "Allow: /",
    "",
    ...AI_CRAWLERS.flatMap((agent) => [`User-agent: ${agent}`, "Allow: /", ""]),
    `Sitemap: ${sitemapUrl}`,
    `# LLMs context: ${llmsUrl}`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
};
