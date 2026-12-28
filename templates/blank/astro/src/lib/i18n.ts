export type Locale = "zh" | "en";
export type PageKey = "home" | "about";

const selected = import.meta.env.PUBLIC_SINGLE_LOCALE;
export const SINGLE_LOCALE: Locale | undefined =
  selected === "zh-CN" ? "zh" : selected === "en" ? "en" : undefined;
if (selected && !SINGLE_LOCALE) throw new Error("Unsupported single locale");
export const DEFAULT_LOCALE: Locale = SINGLE_LOCALE ?? "zh";
export const SUPPORTED_LOCALES: readonly Locale[] = SINGLE_LOCALE ? [SINGLE_LOCALE] : ["zh", "en"];

const uiMessages = {
  zh: {
    htmlLang: "zh-CN",
    nav: {
      home: "首页",
      about: "关于我们",
    },
    toggleLang: "EN",
    toggleLangLabel: "切换到英文",
    themeLight: "切换到浅色模式",
    themeDark: "切换到暗黑模式",
    dataSource: "数据源",
    sourceLabels: {
      api: "Klozon API",
      mock: "本地 Mock",
    },
    footerNote: "基于 Klozon Starter 构建",
    llmsLink: "llms.txt",
  },
  en: {
    htmlLang: "en",
    nav: {
      home: "Home",
      about: "About",
    },
    toggleLang: "中文",
    toggleLangLabel: "Switch to Chinese",
    themeLight: "Switch to light mode",
    themeDark: "Switch to dark mode",
    dataSource: "Data source",
    sourceLabels: {
      api: "Klozon API",
      mock: "Local Mock",
    },
    footerNote: "Built with Klozon Starter",
    llmsLink: "llms.txt",
  },
} as const;

export function resolveLocale(param?: string): Locale | undefined {
  if (!param) return DEFAULT_LOCALE;
  if (SINGLE_LOCALE) return undefined;
  return SUPPORTED_LOCALES.find((locale) => locale === param);
}

export function getAlternateLocale(locale: Locale): Locale {
  return locale === "zh" ? "en" : "zh";
}

export function getMessages(locale: Locale) {
  return uiMessages[locale] ?? uiMessages[DEFAULT_LOCALE];
}

export function localizedPath(locale: Locale, page: PageKey): string {
  const prefix = locale !== DEFAULT_LOCALE ? "/en" : "";
  if (page === "home") {
    return prefix || "/";
  }
  return `${prefix}/${page}`;
}

export function getLocaleStaticPaths() {
  if (SINGLE_LOCALE) return [{ params: { lang: undefined } }];
  return [
    { params: { lang: undefined } },
    { params: { lang: "en" } },
  ];
}
