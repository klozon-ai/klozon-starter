import type { APIRoute } from "astro";
import { fetchSiteConfig, getCapabilities, getKlozonClient } from "../../lib/klozon";

const requiredFields = ["name", "company", "email", "message"];
const allowedFields = new Set([...requiredFields, "phone", "product"]);

function redirect(query: string, status = 303) {
  return new Response(null, { status, headers: { Location: `/contact?${query}#lead-form-title` } });
}

export const POST: APIRoute = async ({ request }) => {
  const wantsJson = request.headers.get("accept")?.includes("application/json");
  if (!getCapabilities(await fetchSiteConfig()).leadForm) {
    if (wantsJson) return Response.json({ ok: false, error: { code: "FEATURE_DISABLED", message: "询盘功能未开启" } }, { status: 403 });
    return new Response("Not Found", { status: 404 });
  }
  const form = await request.formData();
  if (form.get("website")) return wantsJson ? Response.json({ ok: true }) : redirect("submitted=1");
  const payload = Object.fromEntries([...form.entries()].filter(([key, value]) => allowedFields.has(key) && typeof value === "string" && value.trim() !== "").map(([key, value]) => [key, String(value).trim()]));
  if (requiredFields.some((field) => !payload[field])) {
    if (wantsJson) return Response.json({ ok: false, error: { message: "请填写所有必填项" } }, { status: 400 });
    return redirect("error=1");
  }
  try {
    await getKlozonClient().intake("lead", payload);
    if (wantsJson) return Response.json({ ok: true });
    return redirect("submitted=1");
  } catch {
    if (wantsJson) return Response.json({ ok: false, error: { message: "暂时无法提交，请稍后重试" } }, { status: 502 });
    return redirect("error=1");
  }
};
