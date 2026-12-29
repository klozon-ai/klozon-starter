import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

// Pin SSR form checks to the configured host. Local previews can change ports.
const origin = new URL(process.env.PUBLIC_SITE_URL || "http://127.0.0.1");
const local = ["127.0.0.1", "localhost"].includes(origin.hostname);

export default defineConfig({
  security: {
    allowedDomains: local
      ? [{ hostname: "127.0.0.1" }, { hostname: "localhost" }]
      : [{ hostname: origin.hostname, protocol: origin.protocol.slice(0, -1), port: origin.port }],
  },
  site: process.env.PUBLIC_SITE_URL || "http://localhost:4321",
  output: "server",
  adapter: node({ mode: "standalone" }),
  integrations: [react()],
  vite: {
    // astro check and build must never replace live development dependencies.
    cacheDir: "node_modules/.vite-" + ({
      dev: "dev", typecheck: "check", build: "build", preview: "preview",
    }[process.env.KLOZON_FRONTEND_PHASE || process.env.npm_lifecycle_event] || "standalone"),
    ssr: {
      noExternal: ["@klozon-ai/core", "@klozon-ai/astro"],
    },
    plugins: [tailwindcss()],
  },
});
