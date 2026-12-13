import { buildLlmsTxt } from "@klozon/core";
import type { APIRoute } from "astro";
import { fetchSiteConfig, getKlozonClient, getSiteUrl } from "../lib/klozon";

export const GET: APIRoute = async ({ url }) => {
  const klz = getKlozonClient();
  const siteUrl = getSiteUrl(url);
  const [siteConfig, docs, articles] = await Promise.all([
    fetchSiteConfig(),
    klz.list("doc_page", { fields: ["slug", "title", "summary"], pageSize: 200, fallback: [] }),
    klz.list("article", { fields: ["slug", "title", "summary"], pageSize: 200, fallback: [] }),
  ]);
  const text = buildLlmsTxt({ siteUrl, siteConfig, sections: [
    { heading: "文档中心", items: docs.data.map((item) => ({ title: item.title, url: `/docs/${item.slug}`, summary: item.summary })) },
    { heading: "技术博客", items: articles.data.map((item) => ({ title: item.title, url: `/blog/${item.slug}`, summary: item.summary })) },
  ] });
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
