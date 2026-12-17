import type { APIRoute } from "astro";
import { buildSitemapIndexXml } from "../lib/seo";

export const GET: APIRoute = ({ site }) => {
  return new Response(buildSitemapIndexXml(site), {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
};
