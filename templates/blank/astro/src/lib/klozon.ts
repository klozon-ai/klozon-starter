import { createAstroKlozonClient } from "@klozon-ai/astro";
import mockData from "../mock-data.json";
import type { Locale } from "./i18n";

export type LocalizedText = string | Record<Locale, string>;

export interface SiteData {
  siteConfig: typeof mockData.siteConfig;
  homePage: typeof mockData.homePage;
  aboutPage: typeof mockData.aboutPage;
  source: "api" | "mock";
}

/**
 * Resolve either a plain string from CMS payloads or a bilingual object from mock-data.json.
 */
export function pickLocalized(value: LocalizedText, locale: Locale): string {
  if (typeof value === "string") {
    return value;
  }
  return value[locale] ?? value.zh;
}

export async function loadSiteData(): Promise<SiteData> {
  const baseUrl = process.env.KLOZON_BASE_URL || import.meta.env.PUBLIC_KLOZON_BASE_URL;
  if (!baseUrl) return { ...mockData, source: "mock" };

  const site = process.env.KLOZON_SITE || import.meta.env.PUBLIC_KLOZON_SITE;
  if (!site) throw new Error("KLOZON_SITE is required with KLOZON_BASE_URL");
  const client = createAstroKlozonClient({ baseUrl, site });
  const [config, home, about] = await Promise.all([
    client.singleton("site_config"),
    client.get("page", "home"),
    client.get("page", "about"),
  ]);
  if (!config.data?.brandName || !home.data?.content || !about.data?.content) {
    throw new Error("Missing published site_config, page/home or page/about for " + site);
  }
  return {
    siteConfig: {
      ...config.data,
      tagline: config.data.tagline ?? config.data.brandName,
      description: config.data.description ?? home.data.summary ?? "",
    } as SiteData["siteConfig"],
    homePage: home.data as SiteData["homePage"],
    aboutPage: about.data as SiteData["aboutPage"],
    source: "api",
  };
}
