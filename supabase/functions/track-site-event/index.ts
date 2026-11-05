import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, apikey, authorization",
  "Vary": "Origin",
};

function allowedOrigin(origin: string): boolean {
  try {
    const u = new URL(origin);
    const host = u.hostname.toLowerCase();
    if (u.protocol === "http:" && (host === "localhost" || host === "127.0.0.1")) return true;
    return u.protocol === "https:" &&
      (host === "outfitfever.store" || host === "www.outfitfever.store" || host.endsWith(".pages.dev"));
  } catch {
    return false;
  }
}

function isProductionOrigin(origin: string): boolean {
  try {
    const u = new URL(origin);
    const host = u.hostname.toLowerCase();
    return u.protocol === "https:" && (host === "outfit-fever.pages.dev" || host === "outfitfever.store" || host === "www.outfitfever.store");
  } catch { return false; }
}
function json(body: Record<string, unknown>, status: number, origin: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Access-Control-Allow-Origin": origin,
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") ?? "";
  if (!allowedOrigin(origin)) return new Response("Forbidden origin", { status: 403 });

  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: { ...corsHeaders, "Access-Control-Allow-Origin": origin },
    });
  }
  if (req.method !== "POST") return json({ success: false, error: "Method not allowed." }, 405, origin);
  // Localhost and Cloudflare Pages preview traffic must never pollute production analytics.
  if (!isProductionOrigin(origin)) return json({ success: true, tracked: false }, 200, origin);

  const length = Number(req.headers.get("content-length") ?? "0");
  if (length > 4_000) return json({ success: false, error: "Request too large." }, 413, origin);

  let payload: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 4_000) return json({ success: false, error: "Request too large." }, 413, origin);
    payload = JSON.parse(raw);
  } catch {
    return json({ success: false, error: "Invalid request body." }, 400, origin);
  }

  const eventType = typeof payload.eventType === "string" ? payload.eventType : "";
  const sessionId = typeof payload.sessionId === "string" ? payload.sessionId : "";
  const path = typeof payload.path === "string" ? payload.path : "";
  const productSlug = typeof payload.productSlug === "string" ? payload.productSlug : "";
  const marketplace = typeof payload.marketplace === "string" ? payload.marketplace : "";

  if (!["page_view", "product_view", "amazon_click"].includes(eventType)) {
    return json({ success: false, error: "Unsupported event." }, 400, origin);
  }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId)) {
    return json({ success: false, error: "Invalid session." }, 400, origin);
  }
  if (!path.startsWith("/") || path.length > 200 || path.includes("?") || path.startsWith("/admin")) {
    return json({ success: false, error: "Invalid public path." }, 400, origin);
  }
  if (eventType !== "page_view" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(productSlug)) {
    return json({ success: false, error: "Invalid product reference." }, 400, origin);
  }
  if (eventType === "amazon_click" && !["IN", "US", "GB", "CA"].includes(marketplace)) {
    return json({ success: false, error: "Invalid marketplace." }, 400, origin);
  }

  const url = Deno.env.get("SUPABASE_URL") ?? "";
  let serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const secretKeys = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (!serviceKey && secretKeys) {
    try {
      const parsed = JSON.parse(secretKeys) as Record<string, string>;
      serviceKey = parsed.default || Object.values(parsed)[0] || "";
    } catch {
      serviceKey = "";
    }
  }
  if (!url || !serviceKey) {
    return json({ success: false, error: "Analytics service is not configured." }, 503, origin);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let product: { id: string; slug: string; title: string } | null = null;
  if (eventType !== "page_view") {
    const { data, error } = await supabase
      .from("products")
      .select("id,slug,title")
      .eq("slug", productSlug)
      .eq("status", "published")
      .maybeSingle();
    if (error || !data) return json({ success: false, error: "Product not found." }, 404, origin);
    product = data;
  }

  // Keep a single session from flooding the event table.
  const recent = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count, error: countError } = await supabase
    .from("site_analytics_events")
    .select("id", { count: "exact", head: true })
    .eq("session_id", sessionId)
    .gte("created_at", recent);
  if (countError) return json({ success: false, error: "Analytics is temporarily unavailable." }, 503, origin);
  if ((count ?? 0) >= 240) return json({ success: false, error: "Session event limit reached." }, 429, origin);

  const { error: insertError } = await supabase.from("site_analytics_events").insert({
    event_type: eventType,
    session_id: sessionId,
    path,
    product_id: product?.id ?? null,
    product_slug: product?.slug ?? null,
    product_title: product?.title ?? null,
    marketplace: eventType === "amazon_click" ? marketplace : null,
  });

  if (insertError) {
    console.error("Analytics insert failed:", insertError.message);
    return json({ success: false, error: "Analytics is temporarily unavailable." }, 503, origin);
  }

  return json({ success: true }, 200, origin);
});
