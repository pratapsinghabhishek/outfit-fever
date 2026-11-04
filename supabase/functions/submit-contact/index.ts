import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const baseHeaders = {
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, apikey, authorization",
  "Vary": "Origin",
};
function allowedOrigin(origin: string): boolean {
  try {
    const u = new URL(origin), h = u.hostname.toLowerCase();
    if (u.protocol === "http:" && (h === "localhost" || h === "127.0.0.1")) return true;
    return u.protocol === "https:" &&
      (h === "outfitfever.store" || h === "www.outfitfever.store" || h.endsWith(".pages.dev"));
  } catch { return false; }
}
function response(body: Record<string, unknown>, status: number, origin: string): Response {
  return new Response(JSON.stringify(body), { status, headers: {
    ...baseHeaders, "Access-Control-Allow-Origin": origin, "Content-Type": "application/json",
    "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff",
  }});
}
async function sha256(value: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash)).map(x => x.toString(16).padStart(2, "0")).join("");
}
function validChallengeHost(host: string): boolean {
  const h = host.trim().toLowerCase().replace(/\.$/, "");
  return h === "localhost" || h === "127.0.0.1" || h === "outfitfever.store" ||
    h === "www.outfitfever.store" || h.endsWith(".pages.dev");
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") ?? "";
  if (!allowedOrigin(origin)) return new Response("Forbidden origin", { status: 403 });
  if (req.method === "OPTIONS") return new Response("ok", {
    headers: { ...baseHeaders, "Access-Control-Allow-Origin": origin },
  });
  if (req.method !== "POST") return response({ success:false, error:"Method not allowed." },405,origin);
  if (Number(req.headers.get("content-length") ?? "0") > 12_000)
    return response({ success:false, error:"Request is too large." },413,origin);

  const secret = Deno.env.get("TURNSTILE_SECRET_KEY");
  const salt = Deno.env.get("RATE_LIMIT_SALT") ?? secret;
  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!secret || !salt || !url || !serviceKey)
    return response({ success:false, error:"Contact protection is not configured yet." },503,origin);

  let p: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 12_000) return response({ success:false, error:"Request is too large." },413,origin);
    p = JSON.parse(raw);
  } catch {
    return response({ success:false, error:"Invalid request body." },400,origin);
  }
  if (typeof p.hp_company === "string" && p.hp_company.trim())
    return response({ success:true },200,origin);

  const name = typeof p.name === "string" ? p.name.trim() : "";
  const email = typeof p.email === "string" ? p.email.trim().toLowerCase() : "";
  const subject = typeof p.subject === "string" ? p.subject.trim() : "Editorial Inquiry";
  const message = typeof p.message === "string" ? p.message.trim() : "";
  const token = typeof p.turnstileToken === "string" ? p.turnstileToken.trim() : "";
  const subjects = ["Editorial Inquiry","Affiliate Partnership","Regional Link Report","Brand Collaboration"];
  if (name.length < 2 || name.length > 100)
    return response({ success:false, error:"Please enter a valid name." },400,origin);
  if (email.length < 6 || email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return response({ success:false, error:"Please enter a valid email address." },400,origin);
  if (!subjects.includes(subject))
    return response({ success:false, error:"Please select a valid inquiry type." },400,origin);
  if (message.length < 10 || message.length > 3000)
    return response({ success:false, error:"Message must be between 10 and 3,000 characters." },400,origin);
  if (!token || token.length > 4096)
    return response({ success:false, error:"Please complete the anti-spam check." },400,origin);

  const forwarded = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "";
  const ip = forwarded.split(",")[0].trim();
  const identity = ip ? "ip:" + ip : "email:" + email;
  const hashedIp = await sha256(salt + ":" + identity);
  const supabase = createClient(url, serviceKey, { auth:{persistSession:false,autoRefreshToken:false} });
  const { data: limited, error: limitError } = await supabase.rpc("consume_contact_rate_limit",{p_ip_hash:hashedIp});
  if (limitError) {
    console.error("Rate limit check failed:",limitError.message);
    return response({success:false,error:"Contact service is temporarily unavailable."},503,origin);
  }
  const state = Array.isArray(limited) ? limited[0] : limited;
  if (!state?.allowed)
    return response({success:false,error:"Too many messages. Please try again later."},429,origin);

  const verify = new URLSearchParams({secret,response:token});
  if (ip) verify.set("remoteip",ip);
  let result: {success?:boolean;hostname?:string;action?:string};
  try {
    const v = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:verify});
    if (!v.ok) return response({success:false,error:"Anti-spam verification is temporarily unavailable."},503,origin);
    result = await v.json();
  } catch {
    return response({success:false,error:"Anti-spam verification is temporarily unavailable."},503,origin);
  }
  if (!result.success || result.action !== "contact_submit" || !result.hostname || !validChallengeHost(result.hostname))
    return response({success:false,error:"Anti-spam verification failed. Please try again."},400,origin);

  const {error: insertError} = await supabase.from("contact_messages").insert({name,email,subject,message,status:"new"});
  if (insertError) {
    console.error("Contact insert failed:",insertError.message);
    return response({success:false,error:"We could not send your message right now."},503,origin);
  }
  return response({success:true},200,origin);
});
