import mockData from "../mock-data.json";

export interface SiteData {
  siteConfig: typeof mockData.siteConfig;
  homePage: typeof mockData.homePage;
  source: "api" | "mock";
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
      source: "api",
    };
  } catch {
    return { ...mockData, source: "mock" };
  }
}
