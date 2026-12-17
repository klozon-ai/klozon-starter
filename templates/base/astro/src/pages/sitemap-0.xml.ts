import type { APIRoute } from "astro";
import { buildSitemapUrlsetXml } from "../lib/seo";

export const GET: APIRoute = ({ site }) => {
  return new Response(buildSitemapUrlsetXml(site), {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
};
