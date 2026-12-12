import { buildLlmsTxt } from "@klozon/core";
import type { APIRoute } from "astro";
import { fetchSiteConfig, getCapabilities, getKlozonClient, getSiteUrl } from "../lib/klozon";

export const GET: APIRoute = async ({ url }) => {
  const klz = getKlozonClient();
  const siteUrl = getSiteUrl(url);
  const [siteConfig, products, news, pages] = await Promise.all([
    fetchSiteConfig(),
    klz.list("product", { fields: ["slug", "title", "summary"], pageSize: 100, fallback: [] }),
    klz.list("news", { fields: ["slug", "title", "summary"], pageSize: 100, fallback: [] }),
    klz.list("page", { fields: ["slug", "title", "summary"], pageSize: 100, fallback: [] }),
  ]);
  const text = buildLlmsTxt({ siteUrl, siteConfig, sections: [
    { heading: "产品与解决方案", items: products.data.map((item) => ({ title: item.title, url: `/products/${item.slug}`, summary: item.summary })) },
    { heading: "资讯与动态", items: news.data.map((item) => ({ title: item.title, url: `/news/${item.slug}`, summary: item.summary })) },
    { heading: "站点页面", items: pages.data.filter((item) => item.slug !== "home").filter((item) => getCapabilities(siteConfig).leadForm || item.slug !== "contact").map((item) => ({ title: item.title, url: `/${item.slug}`, summary: item.summary })) },
  ] });
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
