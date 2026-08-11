# AI Companion Backend

Node/Express backend that powers the homepage "Ask My AI Companion" dock. Holds the Gemini
API key server-side and exposes one endpoint that returns an answer, updated conversation
memory, and follow-up questions in a single call.

## 1. Local setup

```bash
cd ai-companion-backend
npm install
cp .env.example .env
# edit .env and paste your Gemini API key from https://aistudio.google.com
npm start
```

Test it:

```bash
curl -X POST http://localhost:3001/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"query":"What are your top skills?","conversationMemory":"","modelMode":"fast"}'
```

Expected: JSON with `answer`, `memory`, and `followUps`.

## 2. Deploy

1. Push this folder to a Node host (Render or Railway both have free-friendly tiers).
   Start command: `npm start`.
2. In the host dashboard, add the env var `GEMINI_API_KEY` (and `PORT` if required).
3. Copy the public backend URL (e.g. `https://your-app.onrender.com`).
4. In `index.html`, set `const AI_API = "https://your-app.onrender.com";` (search for that
   line near the bottom of the file, inside the `<script>` block).
5. Confirm the CORS `origin` list in `server.js` has your real domain(s)
   (`https://www.bimoltheanalyst.com`, `https://bimoltheanalyst.com`). Remove the
   `"null"` / localhost entries before going public.

## 3. Security checklist

- [ ] Gemini API key lives only in backend env vars — never in the frontend or committed to git.
- [ ] CORS locked to your real domain(s) in production.
- [ ] Rate limit (20 requests/min per IP) kept in place.
- [ ] A usage cap/alert is set in Google AI Studio as a backstop.
