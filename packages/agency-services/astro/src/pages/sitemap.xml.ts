import { buildSitemapXml } from "@klozon/core";
import type { APIRoute } from "astro";
import { getKlozonClient, getSiteUrl } from "../lib/klozon";

export const GET: APIRoute = async ({ url }) => {
  const klz = getKlozonClient();
  const siteUrl = getSiteUrl(url);
  const [services, cases, pages] = await Promise.all([
    klz.list("service", { fields: ["slug", "updated_at"], pageSize: 100, fallback: [] }),
    klz.list("case_study", { fields: ["slug", "updated_at"], pageSize: 100, fallback: [] }),
    klz.list("page", { fields: ["slug", "updated_at"], pageSize: 100, fallback: [] }),
  ]);
  const paths = [
    { loc: "/", changefreq: "weekly" as const, priority: 1.0 },
    { loc: "/services", changefreq: "weekly" as const, priority: 0.9 },
    { loc: "/cases", changefreq: "weekly" as const, priority: 0.9 },
    { loc: "/team", changefreq: "monthly" as const, priority: 0.7 },
    ...services.data.map((item) => ({ loc: `/services/${item.slug}`, lastmod: item.updated_at?.slice(0, 10), changefreq: "monthly" as const, priority: 0.8 })),
    ...cases.data.map((item) => ({ loc: `/cases/${item.slug}`, lastmod: item.updated_at?.slice(0, 10), changefreq: "monthly" as const, priority: 0.8 })),
    ...pages.data.filter((item) => item.slug !== "home").map((item) => ({ loc: `/${item.slug}`, lastmod: item.updated_at?.slice(0, 10), changefreq: "monthly" as const, priority: 0.6 })),
  ];
  const uniquePaths = [...new Map(paths.map((entry) => [entry.loc, entry])).values()];
  return new Response(buildSitemapXml(uniquePaths, siteUrl), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
