import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { CHAT_SYSTEM } from "./prompts.js";

const app = express();
app.set("trust proxy", 1); // Render sits behind a proxy; needed for express-rate-limit to read the real client IP
app.use(express.json({ limit: "12kb" }));
app.use(cors({
  origin: [
    "https://bimolcdas.github.io",
    "https://www.bimoltheanalyst.com",
    "https://bimoltheanalyst.com",
    "http://localhost:5500", "http://127.0.0.1:5500", "null" // "null" = file:// during local dev
  ]
}));
app.use("/api/ai/", rateLimit({ windowMs: 60_000, max: 20, standardHeaders: true }));

const clean = (s, max = 1000) => (typeof s === "string" ? s.slice(0, max) : "");

app.get("/api/db-ping", (_req, res) => res.json({ status: "ok" }));

// ONE call: answer + memory + follow-ups together, via OpenRouter's
// OpenAI-compatible chat completions endpoint (https://openrouter.ai/api/v1).
// OpenRouter proxies OpenAI/Claude/Gemini/Llama/etc. behind one API key & one
// request shape, so any OPENROUTER_MODEL id from https://openrouter.ai/models
// works here without further code changes.
app.post("/api/ai/chat", async (req, res) => {
  try {
    const query = clean(req.body?.query);
    const memory = clean(req.body?.conversationMemory, 1500);
    const mode = req.body?.modelMode === "quality" ? "quality" : "fast";
    if (!query) return res.status(400).json({ error: "Missing query" });

    const model = mode === "quality"
      ? (process.env.OPENROUTER_MODEL_QUALITY || "openai/gpt-4o")
      : (process.env.OPENROUTER_MODEL_FAST || "openai/gpt-4o-mini");

    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENROUTE_API_KEY}`,
        "HTTP-Referer": "https://bimolcdas.github.io/portfolio/",
        "X-Title": "Bimol the Analyst — AI Companion"
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: CHAT_SYSTEM },
          { role: "user", content: `Conversation memory: ${memory || "(none)"}\n\nVisitor question: ${query}` }
        ],
        temperature: 0.6,
        max_tokens: 600,
        response_format: { type: "json_object" }
      })
    });

    if (!r.ok) throw new Error("OpenRouter " + r.status + " " + (await r.text()));
    const data = await r.json();
    const raw = data.choices?.[0]?.message?.content ?? "{}";

    let out;
    try { out = JSON.parse(raw); } catch { out = { answer: raw, memory, followUps: [] }; }

    res.json({
      answer: out.answer || "Sorry, I couldn't generate a response.",
      memory: out.memory || memory,
      followUps: Array.isArray(out.followUps) ? out.followUps.slice(0, 3) : []
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "chat failed" });
  }
});

app.listen(process.env.PORT || 3001, () =>
  console.log("AI Companion (OpenRouter) running on port " + (process.env.PORT || 3001)));
