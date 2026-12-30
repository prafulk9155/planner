# 2027 · Planner

A calm, pastel "glass" planner for the whole year. Every section saves to MongoDB.

**Sections:** Today · Calendar · Health · Goals · Finances · Content · Vision board · Year in dots · Monthly reset · Settings

- **Today** – priorities, habits, mood, water, notes and the day's calendar plans
- **Calendar** – month grid, colour-coded plans with times
- **Health** – water, sleep, steps, workout, weight, 14-day history
- **Goals** – yearly goals by area, numeric targets, milestones
- **Finances** – savings jar (+10/+50/+100, take money out), monthly in/out, left to spend, budget by category, no-spend days
- **Content** – idea → drafting → scheduled → posted board per platform
- **Vision board** – text and image cards
- **Year in dots** – colour every day of the year by mood (shared with Today)
- **Monthly reset** – checklist, last month's money, reflection prompts
- **Settings** – name, currency (INR default), savings goal, health goals, JSON backup, log out

## Stack

- Next.js 15 (App Router) – UI + API routes
- MongoDB (Atlas free tier works) via the official `mongodb` driver
- Passcode login (signed, httpOnly cookie) so your planner isn't public

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in MONGODB_URI and APP_PASSWORD
npm run dev
```

Quick UI preview without a database: set `MONGODB_URI=memory` in `.env.local` (dev only, data is lost on restart).

## Environment variables

| Name | Required | What it is |
| --- | --- | --- |
| `MONGODB_URI` | yes | Atlas connection string |
| `MONGODB_DB` | no | Database name, default `planner2027` |
| `APP_PASSWORD` | yes in production | Passcode to open the planner |
| `SESSION_SECRET` | no | Long random string to sign the login cookie |
| `ALLOWED_ORIGINS` | no | Sites allowed to call the API from a browser, default `https://prafulk9155.github.io` |

## Deploy to Vercel

1. Import this repo in Vercel (framework: Next.js, no build settings to change).
2. Add the environment variables above.
3. In MongoDB Atlas → Network Access, allow `0.0.0.0/0` (Vercel uses changing IPs).
4. Deploy. On iPhone, open the site in Safari → Share → **Add to Home Screen**.

## Free hosting on GitHub Pages (optional, UI only)

GitHub Pages only serves static files, so it can't run the API or talk to MongoDB.
This repo can publish a static copy of the UI to Pages that calls the API on Vercel:

1. Deploy to Vercel first (above) and copy its URL.
2. In GitHub: **Settings → Secrets and variables → Actions → Variables** → add `PLANNER_API_URL` = your Vercel URL.
3. **Settings → Pages → Source: GitHub Actions**.
4. Push to `main` (or run the "Deploy UI to GitHub Pages" workflow). The site appears at `https://<user>.github.io/<repo>/`.
5. If you use a custom domain for Pages, add it to `ALLOWED_ORIGINS` in Vercel (comma separated; default `https://prafulk9155.github.io`).

On Pages the login token is kept in the browser's localStorage (Safari blocks cross-site cookies), sent as a `Bearer` header.

## API

All data goes through one small, whitelisted API:

- `GET /api/data/:collection?field=value&from=YYYY-MM-DD&to=YYYY-MM-DD`
- `POST /api/data/:collection` – insert
- `PUT /api/data/:collection` – `{ match, set }` upsert by key field (e.g. a date)
- `PATCH /api/data/:collection/:id`, `DELETE /api/data/:collection/:id`
- `GET /api/export` – full JSON backup

Bodies are sanitised (no `$` or dotted keys) and only listed collections and filter fields are allowed (`lib/collections.js`).
