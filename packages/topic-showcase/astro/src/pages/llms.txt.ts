import { buildLlmsTxt } from "@klozon/core";
import type { APIRoute } from "astro";
import { fetchSiteConfig, getKlozonClient, getSiteUrl } from "../lib/klozon";

export const GET: APIRoute = async ({ url }) => {
  const klz = getKlozonClient();
  const siteUrl = getSiteUrl(url);
  const [siteConfig, stories, highlights] = await Promise.all([
    fetchSiteConfig(),
    klz.list("story", { fields: ["slug", "title", "summary"], pageSize: 100, fallback: [] }),
    klz.list("highlight", { fields: ["slug", "title", "summary"], pageSize: 50, fallback: [] }),
  ]);

  const text = buildLlmsTxt({
    siteUrl,
    siteConfig,
    sections: [
      {
        heading: "深度内容",
        items: stories.data.map((item) => ({
          title: item.title,
          url: `/stories/${item.slug}`,
          summary: item.summary,
        })),
      },
      {
        heading: "核心亮点",
        items: highlights.data.map((item) => ({
          title: item.title,
          url: "/highlights",
          summary: item.summary,
        })),
      },
    ],
  });

  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
