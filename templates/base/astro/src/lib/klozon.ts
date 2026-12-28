import { createAstroKlozonClient } from "@klozon-ai/astro";
import { KlozonClientError } from "@klozon-ai/core";
import type mockData from "../mock-data.json";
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

export class ContentUnavailable extends Error {}

export async function loadSiteData(): Promise<SiteData> {
  const baseUrl = process.env.KLOZON_BASE_URL || import.meta.env.PUBLIC_KLOZON_BASE_URL;
  if (!baseUrl) {
    if (import.meta.env.DEV && process.env.KLOZON_MOCK === "1") {
      const { default: demo } = await import("../mock-data.json");
      return { ...demo, source: "mock" };
    }
    throw new ContentUnavailable("Missing Klozon API address");
  }

  const site = process.env.KLOZON_SITE || import.meta.env.PUBLIC_KLOZON_SITE;
  if (!site) throw new ContentUnavailable("KLOZON_SITE is required with KLOZON_BASE_URL");
  const client = createAstroKlozonClient({ baseUrl, site });
  const [config, home, about] = await Promise.all([
    client.singleton("site_config").catch((error) => {
      if (!import.meta.env.DEV || !(error instanceof KlozonClientError) ||
          error.status !== 404 || error.code !== "PREVIEW_SCOPE_EXCLUDED") throw error;
      return { data: { brandName: site, tagline: site, description: { zh: site, en: site },
        capabilities: { leadForm: false, aiSupport: false, auth: false, commerce: false } } };
    }),
    client.get("page", "home"),
    client.get("page", "about"),
  ]).catch((cause) => {
    throw new ContentUnavailable("Content API unavailable", { cause });
  });
  if (!config.data?.brandName || !home.data?.content || !about.data?.content) {
    throw new ContentUnavailable("Missing published site_config, page/home or page/about for " + site);
  }
  const homePage = home.data as SiteData["homePage"];
  return {
    siteConfig: {
      ...config.data,
      tagline: config.data.tagline ?? config.data.brandName,
      description: config.data.description ?? {
        zh: homePage.content.zh?.subheadline ?? home.data.summary ?? "",
        en: homePage.content.en?.subheadline ?? home.data.summary ?? "",
      },
    } as SiteData["siteConfig"],
    homePage,
    aboutPage: about.data as SiteData["aboutPage"],
    source: "api",
  };
}
