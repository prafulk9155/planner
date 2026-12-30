# 2027 · Planner

A calm, pastel "glass" planner for the whole year: your day, calendar, health, goals, money, content ideas, vision board and a mood dot for every day. Everything saves to your own MongoDB database, and it works on desktop and iPhone.

![Finances](docs/screenshots/finances-desktop.png)

## Screenshots

| Today | Calendar |
| --- | --- |
| ![Today](docs/screenshots/today-desktop.png) | ![Calendar](docs/screenshots/calendar-desktop.png) |
| **Health** | **Goals** |
| ![Health](docs/screenshots/health-desktop.png) | ![Goals](docs/screenshots/goals-desktop.png) |
| **Content** | **Vision board** |
| ![Content](docs/screenshots/content-desktop.png) | ![Vision board](docs/screenshots/vision-desktop.png) |
| **Year in dots** | **Monthly reset** |
| ![Year in dots](docs/screenshots/dots-desktop.png) | ![Monthly reset](docs/screenshots/reset-desktop.png) |

### On iPhone

| Today | Finances | Calendar | Year in dots |
| --- | --- | --- | --- |
| <img src="docs/screenshots/today-mobile.png" width="200" alt="Today on iPhone"> | <img src="docs/screenshots/finances-mobile.png" width="200" alt="Finances on iPhone"> | <img src="docs/screenshots/calendar-mobile.png" width="200" alt="Calendar on iPhone"> | <img src="docs/screenshots/dots-mobile.png" width="200" alt="Year in dots on iPhone"> |

Screenshots use made-up demo data (`scripts/seed-demo.mjs`). To refresh them, run the **Update README screenshots** workflow in the Actions tab.

## Features

| Section | What you can do |
| --- | --- |
| **Today** | Priorities with check-off, habits, mood of the day, water, notes and a gratitude line, plus today's calendar plans |
| **Calendar** | Month grid with colour-coded plans and times; tap a day to add, rename or delete |
| **Health** | Water, sleep, steps, workout, weight, meals and how you feel; 14-day history with averages |
| **Goals** | Yearly goals by area, numeric targets with +/−, milestones, deadlines and a "why" |
| **Finances** | Savings jar (+10/+50/+100/+500, take money out), monthly in/out and left to spend, income list, budget by category with spent vs limit, no-spend days |
| **Content** | Idea → Drafting → Scheduled → Posted board, per platform, with dates and notes |
| **Vision board** | Text and image cards in soft colours |
| **Year in dots** | Colour every day of the year by mood (shared with Today) and see the totals |
| **Monthly reset** | Reset checklist, last month's money summary, reflection prompts and a word of the month |
| **Settings** | Name, planner year, currency (₹ INR default), savings goal, daily health goals, JSON backup, log out |

## Tech stack

- **Next.js 15** (App Router), React 19, plain CSS (glassmorphism, no UI library)
- **MongoDB** with the official driver (MongoDB Atlas free tier works)
- **Passcode login**: signed httpOnly cookie, or a Bearer token for the GitHub Pages copy
- **Hosting**: Vercel (full app) and optionally GitHub Pages (static UI that calls the Vercel API)

```
app/
  (planner)/<section>/page.js   one page per section
  api/data/[col]/...            one whitelisted CRUD API for every collection
  api/auth/...                  login / logout
  api/export                    JSON backup
components/                     Shell (sidebar), UI pieces, data hooks, settings
lib/                            MongoDB client, collections whitelist, auth, dates
scripts/                        demo data + screenshot scripts
```

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in MONGODB_URI and APP_PASSWORD
npm run dev                  # http://localhost:3000
```

Want to look around without a database? Put `MONGODB_URI=memory` in `.env.local`. This uses an in-memory store (dev only, data is lost on restart). Fill it with demo data:

```bash
BASE_URL=http://localhost:3000 node scripts/seed-demo.mjs
```

## Environment variables

| Name | Required | What it is |
| --- | --- | --- |
| `MONGODB_URI` | yes | MongoDB Atlas connection string |
| `MONGODB_DB` | no | Database name, default `planner2027` |
| `APP_PASSWORD` | yes in production | Passcode to open the planner. Without it the production app refuses to open |
| `SESSION_SECRET` | no | Long random string used to sign the login cookie |
| `ALLOWED_ORIGINS` | no | Sites allowed to call the API from a browser, comma separated. Default `https://prafulk9155.github.io` |

## Deploy to Vercel (recommended)

1. On [vercel.com](https://vercel.com), click **Add New → Project** and import this repo. Framework: Next.js, no build settings to change.
2. Add the environment variables `MONGODB_URI` and `APP_PASSWORD` (and `SESSION_SECRET` if you like).
3. In MongoDB Atlas → **Network Access**, allow `0.0.0.0/0`, because Vercel uses changing IPs.
4. Click **Deploy**. Every push to `main` deploys again by itself.
5. On iPhone, open the site in Safari → **Share → Add to Home Screen**.

## Free copy on GitHub Pages (optional)

GitHub Pages only serves static files, so it can't run the API or reach MongoDB. The workflow `.github/workflows/pages.yml` builds a static copy of the UI that calls the API on Vercel.

1. Deploy to Vercel first and copy its URL.
2. In GitHub: **Settings → Secrets and variables → Actions → Variables**, add `PLANNER_API_URL` = your Vercel URL.
3. **Settings → Pages → Source: GitHub Actions**.
4. Run the **Deploy UI to GitHub Pages** workflow (or push to `main`). The site appears at `https://<user>.github.io/<repo>/`.
5. If you use a custom domain for Pages, add it to `ALLOWED_ORIGINS` in Vercel.

On Pages the login token is kept in the browser's localStorage, because Safari blocks cross-site cookies. It is sent as a `Bearer` header.

## API

One small, whitelisted API serves every section:

| Method | Path | What it does |
| --- | --- | --- |
| `GET` | `/api/data/:collection?field=value&from=YYYY-MM-DD&to=YYYY-MM-DD` | List with simple filters |
| `POST` | `/api/data/:collection` | Insert |
| `PUT` | `/api/data/:collection` | Upsert by key field, body `{ match, set }` (e.g. one log per date) |
| `PATCH` | `/api/data/:collection/:id` | Update |
| `DELETE` | `/api/data/:collection/:id` | Delete |
| `GET` | `/api/export` | Full JSON backup |

Only collections and filter fields listed in `lib/collections.js` are allowed, and request bodies are cleaned of `$` and dotted keys so they can't inject MongoDB operators.
