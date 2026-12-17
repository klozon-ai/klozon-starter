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

/**
 * Load site data from KLOZON_BASE_URL when a backend is active,
 * otherwise fall back to local mock-data.json for pure static preview.
 */
export async function loadSiteData(): Promise<SiteData> {
  const baseUrl = process.env.KLOZON_BASE_URL || import.meta.env.PUBLIC_KLOZON_BASE_URL;
  if (!baseUrl) {
    return { ...mockData, source: "mock" };
  }
  try {
    const res = await fetch(`${baseUrl.replace(/\/$/, "")}/api/v1/contents?type=site_config&limit=1`);
    if (!res.ok) {
      return { ...mockData, source: "mock" };
    }
    const json = await res.json();
    const item = json?.data?.[0]?.payload;
    if (!item) {
      return { ...mockData, source: "mock" };
    }
    return {
      siteConfig: { ...mockData.siteConfig, ...item },
      homePage: mockData.homePage,
      aboutPage: mockData.aboutPage,
      source: "api",
    };
  } catch {
    return { ...mockData, source: "mock" };
  }
}
