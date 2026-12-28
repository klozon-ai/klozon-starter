import { defineMiddleware } from "astro:middleware";
import { ContentUnavailable } from "./lib/klozon";

export const onRequest = defineMiddleware(async (_, next) => {
  try {
    return await next();
  } catch (error) {
    if (!(error instanceof ContentUnavailable)) throw error;
    return new Response("Service Unavailable", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
});
