import { createAstroKlozonClient } from "@klozon/astro";
import type { SiteConfig } from "../klozon-types";

export interface SiteCapabilities {
  auth: boolean;
  commerce: boolean;
  leadForm: boolean;
  aiSupport: boolean;
}

export interface NavItem {
  id?: string;
  label: string;
  href: string;
}

export interface PageAction {
  label: string;
  href: string;
}

export interface PageSection {
  type: "hero" | "capabilities" | "story";
  eyebrow?: string;
  heading?: string;
  text?: string;
  image?: string;
  primaryAction?: PageAction;
  secondaryAction?: PageAction;
  items?: { title: string; text: string; href: string }[];
}

const DEFAULT_SITE_CONFIG: SiteConfig = {
  slug: "site-config",
  title: "Klozon Site",
  brandName: "Klozon",
  siteType: "corporate-showcase",
  capabilities: { auth: false, commerce: false, leadForm: true, aiSupport: false },
  headerNav: [
    { id: "nav_home", label: "首页", href: "/" },
    { id: "nav_products", label: "产品中心", href: "/products" },
    { id: "nav_news", label: "资讯动态", href: "/news" },
    { id: "nav_about", label: "关于我们", href: "/about" },
  ],
  footerNav: [],
  seoDefaultTitle: "Klozon Site",
  seoDefaultDescription: "由 Klozon 驱动的现代内容站点。",
};

function getMediaBaseUrl(): string {
  return process.env.KLOZON_MEDIA_BASE_URL || import.meta.env.PUBLIC_KLOZON_MEDIA_BASE_URL || "";
}

export function getKlozonClient() {
  return createAstroKlozonClient({
    baseUrl: process.env.KLOZON_BASE_URL || import.meta.env.PUBLIC_KLOZON_BASE_URL || "http://127.0.0.1:8080",
    site: process.env.KLOZON_SITE || import.meta.env.PUBLIC_KLOZON_SITE || "default",
    mediaBaseUrl: getMediaBaseUrl(),
    onError: (error, context) => console.error(`[klozon] ${context.url}`, error),
  });
}

export function getSiteUrl(requestUrl: URL): string {
  return process.env.PUBLIC_SITE_URL || import.meta.env.PUBLIC_SITE_URL || requestUrl.origin;
}

export async function fetchSiteConfig(): Promise<SiteConfig> {
  const response = await getKlozonClient().singleton("site_config", {
    fields: "@detail",
    fallback: DEFAULT_SITE_CONFIG,
  });
  return response.data ?? DEFAULT_SITE_CONFIG;
}

export function getBrandName(siteConfig: SiteConfig): string {
  return siteConfig.brandName || siteConfig.title || "Klozon";
}

export function getCapabilities(siteConfig: SiteConfig): SiteCapabilities {
  const raw = siteConfig.capabilities ?? {};
  return {
    auth: Boolean(raw.auth),
    commerce: Boolean(raw.commerce),
    leadForm: raw.leadForm !== false,
    aiSupport: Boolean(raw.aiSupport),
  };
}

export function getNav(siteConfig: SiteConfig, key: "headerNav" | "footerNav"): NavItem[] {
  return (Array.isArray(siteConfig[key]) ? siteConfig[key] : []) as NavItem[];
}

export function getMediaUrl(key?: string | null): string {
  return getKlozonClient().mediaUrl(key);
}

export function paragraphs(body?: string): string[] {
  return (body ?? "").split(/\n\s*\n/).filter(Boolean);
}
