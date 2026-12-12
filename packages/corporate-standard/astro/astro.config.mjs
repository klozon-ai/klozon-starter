import { defineConfig } from "astro/config";
import { klozon } from "@klozon/astro";
import node from "@astrojs/node";

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  vite: {
    define: {
      "import.meta.env.PUBLIC_SITE_URL": JSON.stringify(process.env.PUBLIC_SITE_URL ?? ""),
    },
  },
  integrations: [
    klozon({
      baseUrl: process.env.KLOZON_BASE_URL ?? "http://127.0.0.1:8080",
      site: process.env.KLOZON_SITE ?? "default",
      mediaBaseUrl: process.env.KLOZON_MEDIA_BASE_URL ?? "",
    }),
  ],
});
