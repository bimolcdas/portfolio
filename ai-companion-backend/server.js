import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { CHAT_SYSTEM } from "./prompts.js";

const app = express();
app.use(express.json({ limit: "12kb" }));
app.use(cors({
  origin: [
    "https://www.bimoltheanalyst.com",
    "https://bimoltheanalyst.com",
    "http://localhost:5500", "http://127.0.0.1:5500", "null" // "null" = file:// during local dev
  ]
}));
app.use("/api/ai/", rateLimit({ windowMs: 60_000, max: 20, standardHeaders: true }));

const clean = (s, max = 1000) => (typeof s === "string" ? s.slice(0, max) : "");

app.get("/api/db-ping", (_req, res) => res.json({ status: "ok" }));

// ONE call: answer + memory + follow-ups together via Gemini JSON mode
app.post("/api/ai/chat", async (req, res) => {
  try {
    const query = clean(req.body?.query);
    const memory = clean(req.body?.conversationMemory, 1500);
    const mode = req.body?.modelMode === "quality" ? "quality" : "fast";
    if (!query) return res.status(400).json({ error: "Missing query" });

    const model = mode === "quality" ? "gemini-2.0-flash" : "gemini-1.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: CHAT_SYSTEM }] },
        contents: [{ role: "user", parts: [{ text: `Conversation memory: ${memory || "(none)"}\n\nVisitor question: ${query}` }] }],
        generationConfig: {
          temperature: 0.6,
          maxOutputTokens: 600,
          responseMimeType: "application/json"
        }
      })
    });

    if (!r.ok) throw new Error("Gemini " + r.status + " " + (await r.text()));
    const data = await r.json();
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";

    let out;
    try { out = JSON.parse(raw); } catch { out = { answer: raw, memory, followUps: [] }; }

    res.json({
      answer: out.answer || "Sorry, I couldn't generate a response.",
      memory: out.memory || memory,
      followUps: Array.isArray(out.followUps) ? out.followUps.slice(0, 3) : []
    });
  } catch (e) {
    res.status(500).json({ error: "chat failed" });
  }
});

app.listen(process.env.PORT || 3001, () =>
  console.log("AI Companion (Gemini lite) running on port " + (process.env.PORT || 3001)));
