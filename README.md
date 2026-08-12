# bimoltheanalyst.com

Personal portfolio site for Bimol Chandra Das — static HTML/CSS/JS pages plus a small
Node/Express backend that powers the "AI Companion" chat widget on the homepage.

## Structure

```
/                       → static site (GitHub Pages root)
  index.html            → homepage (hero + AI Companion dock/launcher)
  about.html
  experiences.html
  research.html
  projects.html
  services.html
  media.html
  assets/               → images, favicons, resume PDF
ai-companion-backend/    → Node/Express API for the AI Companion (deployed separately)
```

## 1. Publish the static site with GitHub Pages

1. Create a new GitHub repo and push this whole folder to it (see "Push to GitHub" below).
2. In the repo: **Settings → Pages → Source** → select the `main` branch, root folder (`/`).
3. GitHub gives you a URL like `https://<username>.github.io/<repo>/`. If you're using the
   custom domain `bimoltheanalyst.com`, add a `CNAME` file at the repo root containing just
   that domain, and point your DNS at GitHub Pages per
   [GitHub's custom domain docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site).

## 2. Deploy the AI Companion backend

GitHub Pages only serves static files — it can't run the Express server. Deploy
`ai-companion-backend/` to a Node host (Render, Railway, and Vercel all work; see that
folder's own README.md for full steps). In short:

1. Push this repo to GitHub (the backend can deploy straight from the `ai-companion-backend/`
   subfolder).
2. On your chosen host, set the **root/start directory** to `ai-companion-backend`, build
   command `npm install`, start command `npm start`.
3. Add the environment variable `OPENROUTE_API_KEY` (from https://openrouter.ai/keys)
   in the host's dashboard — never commit it. Optionally set `OPENROUTER_MODEL_FAST` /
   `OPENROUTER_MODEL_QUALITY` to any model id from https://openrouter.ai/models (defaults:
   `openai/gpt-4o-mini` / `openai/gpt-4o`).
4. Copy the public URL the host gives you (e.g. `https://your-app.onrender.com`).

## 3. Wire the frontend to the live backend

1. In `index.html`, find `const AI_API = "https://your-backend.example.com";` near the
   bottom of the file and replace it with your real backend URL from step 2.
2. In `ai-companion-backend/server.js`, update the `cors({ origin: [...] })` list to your
   real GitHub Pages / custom domain, and remove the `localhost` / `"null"` dev entries.
3. Commit and push — GitHub Pages redeploys automatically.

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial site + AI companion backend"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
