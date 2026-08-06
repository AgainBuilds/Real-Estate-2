# PropertyFlow AI — Demo

A click-through demo dashboard: Overview, Leads, Pipeline, Conversations
(with a mock AI lead-extraction assistant), and Integrations. All data is
local sample data — nothing is wired to a real backend or live AI.

## Run locally

```
npm install
npm run dev
```

## Deploy to Vercel

**Option A — Vercel CLI**
```
npm install -g vercel
vercel
```
Follow the prompts. Vercel auto-detects this as a Vite app — no config needed.

**Option B — GitHub + Vercel dashboard**
1. Push this folder to a new GitHub repo.
2. Go to vercel.com → New Project → import that repo.
3. Framework preset: Vite (auto-detected). Click Deploy.

Build command: `npm run build` · Output directory: `dist` — both auto-detected.
