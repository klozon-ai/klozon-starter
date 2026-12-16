export type Locale = "zh" | "en";

const messages = {
  zh: {
    badge: "Klozon AI 开发基础模板",
    title: "从这里开始构建你的站点",
    subtitle: "内置 Astro + React + Tailwind CSS + Lucide + 中英文 + SEO & GEO 底座。",
    toggleLang: "English",
  },
  en: {
    badge: "Klozon AI Base Template",
    title: "Start building your site here",
    subtitle: "Includes Astro + React + Tailwind CSS + Lucide + ZH/EN i18n + SEO & GEO baseline.",
    toggleLang: "中文",
  },
} as const;

export function getMessages(locale: Locale) {
  return messages[locale] ?? messages.zh;
}
