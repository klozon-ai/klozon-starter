import { buildLlmsTxt } from "@klozon/core";
import type { APIRoute } from "astro";
import { fetchSiteConfig, getKlozonClient, getSiteUrl } from "../lib/klozon";

export const GET: APIRoute = async ({ url }) => {
  const klz = getKlozonClient();
  const siteUrl = getSiteUrl(url);
  const [siteConfig, features, plans, changelog] = await Promise.all([
    fetchSiteConfig(),
    klz.list("feature", { fields: ["slug", "title", "summary"], pageSize: 100, fallback: [] }),
    klz.list("pricing_plan", { fields: ["slug", "title", "summary"], pageSize: 20, fallback: [] }),
    klz.list("changelog", { fields: ["slug", "title", "summary"], pageSize: 50, fallback: [] }),
  ]);
  const text = buildLlmsTxt({ siteUrl, siteConfig, sections: [
    { heading: "核心功能", items: features.data.map((item) => ({ title: item.title, url: "/features", summary: item.summary })) },
    { heading: "定价方案", items: plans.data.map((item) => ({ title: item.title, url: "/pricing", summary: item.summary })) },
    { heading: "更新日志", items: changelog.data.map((item) => ({ title: item.title, url: `/changelog/${item.slug}`, summary: item.summary })) },
  ] });
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
