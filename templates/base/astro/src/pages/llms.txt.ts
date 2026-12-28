import type { APIRoute } from "astro";
import { localizedPath, getMessages, DEFAULT_LOCALE, SUPPORTED_LOCALES } from "../lib/i18n";
import { loadSiteData, pickLocalized } from "../lib/klozon";
import { absoluteUrl } from "../lib/seo";

export const GET: APIRoute = async ({ site }) => {
  const data = await loadSiteData();
  const zh = DEFAULT_LOCALE === "zh";
  const home = data.homePage.content[DEFAULT_LOCALE];
  const about = data.aboutPage.content[DEFAULT_LOCALE];
  const body = [
    `# ${data.siteConfig.brandName}`,
    "",
    ...SUPPORTED_LOCALES.map((locale) => `> ${pickLocalized(data.siteConfig.description, locale)}`),
    "",
    zh ? "## 页面" : "## Pages",
    ...SUPPORTED_LOCALES.flatMap((locale) => {
      const t = getMessages(locale);
      return [
        `- [${t.nav.home}](${absoluteUrl(localizedPath(locale, "home"), site)}): ${data.homePage.content[locale].headline}`,
        `- [${t.nav.about}](${absoluteUrl(localizedPath(locale, "about"), site)}): ${data.aboutPage.content[locale].headline}`,
      ];
    }),
    "",
    `## ${home.featuresTitle}`,
    ...home.features.map((item) => `- **${item.title}**: ${item.description}`),
    "",
    zh ? "## 设计原则" : "## Design Principles",
    ...about.principles.map((item) => `- **${item.title}**: ${item.description}`),
    "",
    `- [${zh ? "站点地图" : "Sitemap"}](${absoluteUrl("/sitemap.xml", site)})`,
    `- [Robots](${absoluteUrl("/robots.txt", site)})`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
};
