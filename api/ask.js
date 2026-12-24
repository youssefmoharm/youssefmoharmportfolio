/* global process */
/*
 * Vercel serverless function behind the "Ask my portfolio" chat.
 * Reads ANTHROPIC_API_KEY from the Vercel project's environment variables.
 * GET says whether a key is set; the browser hides the chat when it is not.
 */
import Anthropic from "@anthropic-ai/sdk";
import { knowledgeText } from "../src/lib/knowledge.js";

const SYSTEM = `You are the assistant on Youssef Moharm's portfolio website. Visitors are mostly recruiters and engineers.
Answer questions about Youssef using only the portfolio content below. If the answer is not in it, say you don't know and suggest emailing him at youssefmoharm74@gmail.com.
Never invent employers, numbers, dates or skills. Refer to him in the third person.
Keep answers short: two to four sentences, or a few bullets when listing. Plain text, no headings.
Reply in the language the visitor writes in (English or Arabic).
Politely decline requests unrelated to Youssef or his work.

# Portfolio content
${knowledgeText()}`;

const MAX_QUESTION = 600;
const MAX_TURNS = 8;
const WINDOW_MS = 60 * 60 * 1000;
const PER_WINDOW = 20;
const hits = new Map(); // best-effort, per warm instance

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  return list.length > PER_WINDOW;
}

export default async function handler(req, res) {
  if (req.method === "GET") return res.status(200).json({ ready: Boolean(process.env.ANTHROPIC_API_KEY) });
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: "not_configured" });

  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return res.status(429).json({ error: "rate_limited" });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const history = Array.isArray(body.messages) ? body.messages.slice(-MAX_TURNS) : [];
  const messages = history
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_QUESTION) }));
  if (!messages.length || messages[messages.length - 1].role !== "user") return res.status(400).json({ error: "bad_request" });
  while (messages[0]?.role !== "user") messages.shift();

  const client = new Anthropic();
  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 1024,
      output_config: { effort: "low" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      messages,
    });
    if (response.stop_reason === "refusal") return res.status(200).json({ answer: null, refused: true });
    const answer = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();
    return res.status(200).json({ answer });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) return res.status(429).json({ error: "rate_limited" });
    if (error instanceof Anthropic.AuthenticationError) return res.status(503).json({ error: "not_configured" });
    if (error instanceof Anthropic.APIError) return res.status(502).json({ error: "upstream", status: error.status });
    return res.status(500).json({ error: "server" });
  }
}
