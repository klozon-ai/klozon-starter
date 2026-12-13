import { buildLlmsTxt } from "@klozon/core";
import type { APIRoute } from "astro";
import { fetchSiteConfig, getKlozonClient, getSiteUrl } from "../lib/klozon";

export const GET: APIRoute = async ({ url }) => {
  const klz = getKlozonClient();
  const siteUrl = getSiteUrl(url);
  const [siteConfig, services, cases, team] = await Promise.all([
    fetchSiteConfig(),
    klz.list("service", { fields: ["slug", "title", "summary"], pageSize: 100, fallback: [] }),
    klz.list("case_study", { fields: ["slug", "title", "summary"], pageSize: 100, fallback: [] }),
    klz.list("team_member", { fields: ["slug", "title", "role"], pageSize: 100, fallback: [] }),
  ]);
  const text = buildLlmsTxt({ siteUrl, siteConfig, sections: [
    { heading: "专业服务", items: services.data.map((item) => ({ title: item.title, url: `/services/${item.slug}`, summary: item.summary })) },
    { heading: "客户案例", items: cases.data.map((item) => ({ title: item.title, url: `/cases/${item.slug}`, summary: item.summary })) },
    { heading: "顾问团队", items: team.data.map((item) => ({ title: item.title, url: "/team", summary: item.role })) },
  ] });
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
