import type { APIRoute } from "astro";
import { loadSiteData } from "../lib/klozon";

export const GET: APIRoute = async () => {
  const data = await loadSiteData();
  const body = `# ${data.siteConfig.siteName}\n\n> ${data.siteConfig.description}\n`;
  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
};
