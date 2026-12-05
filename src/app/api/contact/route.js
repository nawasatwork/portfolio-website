import { validateContact } from "@/lib/contact";

/**
 * POST /api/contact
 * -----------------
 * A Next.js Route Handler: server-only code that lives next to the site.
 *
 * Flow:
 *   1. Parse JSON body (400 if it isn't JSON).
 *   2. Honeypot check: if the hidden "company" field is filled, it's a bot.
 *      Reply 200 so the bot thinks it worked, but send nothing.
 *   3. Rate limit: max 3 messages per IP per 10 minutes (429 otherwise).
 *   4. Validate with the shared validator (400 + field errors).
 *   5. Send the email through Resend's HTTP API, if configured.
 *      Not configured → 503, and the browser falls back to a mailto: link.
 *
 * Environment variables (see .env.example):
 *   RESEND_API_KEY     API key from resend.com
 *   CONTACT_TO_EMAIL   where messages are delivered
 *   CONTACT_FROM_EMAIL sender on a domain verified in Resend
 */

// In-memory rate limit store. Simple, but per server instance and reset on
// redeploy. Fine for a portfolio; a real product would use Redis/Upstash.
const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (body?.company) return Response.json({ ok: true });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return Response.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  }

  const { data, errors } = validateContact(body);
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 400 });

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
    return Response.json({ error: "Email delivery is not configured" }, { status: 503 });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
      to: [CONTACT_TO_EMAIL],
      reply_to: data.email, // hitting "Reply" answers the visitor directly
      subject: `Portfolio: message from ${data.name}`,
      html: `<p><strong>${escapeHtml(data.name)}</strong> (${escapeHtml(data.email)}) wrote:</p><p style="white-space:pre-wrap">${escapeHtml(data.message)}</p>`,
    }),
  });

  if (!res.ok) {
    console.error("Resend error", res.status, await res.text().catch(() => ""));
    return Response.json({ error: "Could not send right now" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
