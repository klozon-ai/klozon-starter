import type { APIRoute } from "astro";
import { localizedPath } from "../lib/i18n";
import { loadSiteData, pickLocalized } from "../lib/klozon";
import { absoluteUrl } from "../lib/seo";

export const GET: APIRoute = async ({ site }) => {
  const data = await loadSiteData();
  const enDesc = pickLocalized(data.siteConfig.description, "en");
  const zhDesc = pickLocalized(data.siteConfig.description, "zh");
  const enFeatures = data.homePage.content.en.features;
  const enPrinciples = data.aboutPage.content.en.principles;

  const body = [
    `# ${data.siteConfig.brandName}`,
    "",
    `> ${enDesc}`,
    `> ${zhDesc}`,
    "",
    "## Pages",
    `- [Home (ZH)](${absoluteUrl(localizedPath("zh", "home"), site)}): ${data.homePage.content.zh.headline}`,
    `- [About (ZH)](${absoluteUrl(localizedPath("zh", "about"), site)}): ${data.aboutPage.content.zh.headline}`,
    `- [Home (EN)](${absoluteUrl(localizedPath("en", "home"), site)}): ${data.homePage.content.en.headline}`,
    `- [About (EN)](${absoluteUrl(localizedPath("en", "about"), site)}): ${data.aboutPage.content.en.headline}`,
    "",
    "## Core Capabilities",
    ...enFeatures.map((item) => `- **${item.title}**: ${item.description}`),
    "",
    "## Design Principles",
    ...enPrinciples.map((item) => `- **${item.title}**: ${item.description}`),
    "",
    "## Optional",
    `- [Sitemap](${absoluteUrl("/sitemap-index.xml", site)}): XML sitemap index for crawlers`,
    `- [Robots](${absoluteUrl("/robots.txt", site)}): Crawler access policy`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
};
