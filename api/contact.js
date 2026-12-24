/* global process */
/*
 * Receives the contact form and emails it through Resend.
 * Needs RESEND_API_KEY in the Vercel project. CONTACT_TO and CONTACT_FROM are
 * optional. Without a key it answers 503 and the browser opens the visitor's
 * email app instead.
 */
const TO = "youssefmoharm74@gmail.com";
const FROM = "Portfolio <onboarding@resend.dev>";
const TOPICS = { full: "Full-time role", intern: "Internship", freelance: "Freelance project", other: "Something else" };
const WINDOW_MS = 60 * 60 * 1000;
const PER_WINDOW = 5;
const hits = new Map(); // best-effort, per warm instance

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  return list.length > PER_WINDOW;
}

const line = (v, max) => (typeof v === "string" ? v.replace(/[\r\n]+/g, " ").trim().slice(0, max) : "");

/** Returns a clean message, or null when a required field is missing or wrong. */
export function parseMessage(body) {
  const name = line(body?.name, 100);
  const email = line(body?.email, 200);
  const company = line(body?.company, 150);
  const message = typeof body?.message === "string" ? body.message.trim().slice(0, 5000) : "";
  if (!name || !message || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return null;
  return { name, email, company, message, topic: TOPICS[body.topic] || TOPICS.other };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "bad_request" });
    }
  }
  if (body?.website) return res.status(200).json({ ok: true }); // hidden field: only bots fill it
  const m = parseMessage(body);
  if (!m) return res.status(400).json({ error: "bad_request" });
  if (!process.env.RESEND_API_KEY) return res.status(503).json({ error: "not_configured" });

  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return res.status(429).json({ error: "rate_limited" });

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || FROM,
        to: [process.env.CONTACT_TO || TO],
        reply_to: m.email,
        subject: `${m.topic} · ${m.name}${m.company ? ` (${m.company})` : ""}`,
        text: `${m.message}\n\n${m.name}\n${m.email}${m.company ? `\n${m.company}` : ""}`,
      }),
    });
    if (!r.ok) {
      console.error("resend", r.status, await r.text());
      return res.status(502).json({ error: "upstream" });
    }
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("resend", error);
    return res.status(502).json({ error: "upstream" });
  }
}
