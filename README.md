<p align="center">
  <img src="docs/banner.jpg" alt="Know Your Laws. Shape Your Town." width="100%" />
</p>

<h1 align="center">eLEGIS — Public Legislative Portal</h1>

<p align="center">
  <b>The public website of the Sangguniang Bayan ng Balilihan, Bohol</b><br/>
  Browse officially published ordinances, resolutions, session minutes and councilor records. No account needed.
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="Express" src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white" />
  <img alt="Read-only" src="https://img.shields.io/badge/API-read--only-380075" />
</p>

---

**eLEGIS** (*e* for electronic, plus *legis*, Latin for "law") is the legislative records system of the
Sangguniang Bayan of Balilihan. It has two parts:

| | Repository | Who uses it |
|---|---|---|
| 🏛️ **SB Office System** | [tianspamt/SB_OFFICE_SYSTEM](https://github.com/tianspamt/SB_OFFICE_SYSTEM) | SB staff: upload, review, approve and publish records |
| 🌐 **Public Legislative Portal** | **this repo** | Residents: read what has been published |

Both apps share one Supabase database. This site **only reads** published or public rows. It can't see
drafts, and it can't write anything.

```
 Residents ──► React (Vite + Tailwind) ──► Express API (GET only) ──► Supabase
                                           rate-limited, Helmet        RLS: published rows only
```

## Screenshots

| Home | Feed |
|---|---|
| ![Home](docs/screenshots/hero.jpg) | ![Feed](docs/screenshots/feed.jpg) |
| **Ordinances** | **Record detail & download** |
| ![Ordinances](docs/screenshots/ordinances.jpg) | ![Record detail](docs/screenshots/detail.jpg) |
| **Session minutes** | **Search results** |
| ![Session minutes](docs/screenshots/minutes.jpg) | ![Search](docs/screenshots/search.jpg) |
| **Current council** | **Councilor profile** |
| ![Council](docs/screenshots/council.jpg) | ![Profile](docs/screenshots/profile.jpg) |
| **Home: features** | **About** |
| ![Features](docs/screenshots/features.jpg) | ![About](docs/screenshots/about.jpg) |

## Features

- **Home.** A hero section with live counts of published ordinances, resolutions and session minutes, plus the latest posts from the feed.
- **Feed.** Announcements, activities, SB schedules and legislative trivia from the office, with search, a category filter and sorting.
- **Legislative records.** Ordinances, resolutions and session minutes, each with keyword search, filters for category, year and date, and pagination. A search also matches records by their authors.
- **Record detail.** Full metadata, the associated officials, and a full-screen view or download of the official document.
- **Global search.** One query searches ordinances, resolutions and session minutes together.
- **Council.** Current and previous councils, and a profile for each councilor listing the ordinances and resolutions they authored.
- **About.** The SB's mandate, mission and vision, and the meaning of the eLEGIS name.
- **Responsive.** A mobile tab bar, sub-tabs and loading skeletons on small screens.

### Security by design
- **Read-only from end to end.** CORS allows `GET` only, the API has no write routes, and the database revokes write access from the `anon` role.
- **Two layers of "published-only".** The Express routes filter to published or public rows, and Supabase **Row Level Security** policies enforce the same rule in the database. A bug in one layer still can't leak drafts.
- **No direct Supabase calls from the browser.** The React app only talks to the API.
- **Hardening.** Helmet headers, gzip compression, and rate limiting: 120 requests/min overall and 40 requests/min on legislative search.
- **No public accounts.** The portal is fully anonymous by design. Logins, comments and record editing stay in the SB Office System.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 3, lucide-react, Oxlint |
| Backend | Node.js, Express 4, Helmet, CORS, compression, express-rate-limit |
| Data | Supabase (PostgreSQL + Storage) with Row Level Security |
| Typography | Montserrat (display), Nunito (body), IBM Plex Mono (record numbers) |

## Project structure

```
sb-balilihan-public-website/
├── api/index.js               # Vercel entry: serves the Express app on /api/*
├── backend/
│   └── src/
│       ├── server.js          # Express app, CORS (GET only), Helmet, rate limits
│       ├── routes/            # home, legislative, councilors, about
│       ├── middleware/        # error handler, rate limiters
│       └── lib/               # Supabase client, helpers
├── frontend/
│   └── src/
│       ├── pages/             # Home, Feed, About, SearchResults, legislative/*, councilors/*
│       ├── components/        # Navbar, Footer, RecordCard, SearchFilterBar, Pagination, MobileTabBar…
│       └── api/client.js      # the only place that calls the API
├── db/                        # SQL migrations: schema additions + RLS policies
└── docs/                      # README images
```

## API

All endpoints are `GET` and public.

| Endpoint | Description |
|---|---|
| `/api/health` | Health check, returns `{ "status": "ok" }` |
| `/api/home/stats` | Counts of published records |
| `/api/home/feed` | Public announcements, activities, schedules and trivia |
| `/api/legislative/:type` | List of `ordinances`, `resolutions` or `session-minutes`, with search, filters and pagination |
| `/api/legislative/:type/:id` | Detail for one published record |
| `/api/legislative/:type/:id/download` | The record's document file |
| `/api/councilors/current` | Members of the current council |
| `/api/councilors/previous` | Previous councils, by term |
| `/api/councilors/:id` | Councilor profile and authored records |
| `/api/about` | About-page content |

## Getting started

### Prerequisites
- Node.js 20.19 or newer
- The Supabase project shared with the [SB Office System](https://github.com/tianspamt/SB_OFFICE_SYSTEM)

### 1. Database (do this first)
In Supabase, open the **SQL Editor** and run these in order. Each one is idempotent, so it's safe to re-run.

```
db/001_public_website_schema_and_rls.sql        # public columns, trivia table, RLS read-only policies
db/002_content_posts_and_schedules_rls.sql      # RLS for content posts & schedules
db/003_expose_sb_schedules_to_public.sql        # published schedules visible on /feed
```

Only rows that the office marks as **published** or **public** appear on the site.

### 2. Backend
```bash
cd backend
npm install
```
Create `backend/.env`:
```env
PORT=4000
SUPABASE_URL=https://<your-project>.supabase.co
SUPABASE_ANON_KEY=<anon / publishable key>      # never the service-role key
CORS_ORIGINS=http://localhost:5173              # comma-separated list of allowed sites
FILE_BASE_URL=https://<your-project>.supabase.co/storage/v1/object/public/assets
```
`FILE_BASE_URL` is **required**: the office system stores `filepath` as a path inside the
`assets` bucket (`ordinances/1772….pdf`), not a full URL, so without it every document
preview and download link is broken. The `assets` bucket must be public.
```bash
npm run dev          # http://localhost:4000  →  check /api/health
```

### 3. Frontend
```bash
cd frontend
npm install
```
Create `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:4000/api
```
```bash
npm run dev          # http://localhost:5173
```

> `.env` files are git-ignored. The site only ever needs the **anon** key. Never put the service-role key here.

## Deploying

Both halves deploy as **one Vercel project**, so the site and its API share a single origin
(`/` and `/api`) and there is no CORS between them.

Import the repo on Vercel, leave the root directory as the repo root, and set three
environment variables: `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `FILE_BASE_URL`. That's it —
`vercel.json` holds the build command, the output directory and the routing.

| Piece | How it is served |
|---|---|
| `frontend/` | Built by the root `build` script, published from `frontend/dist` |
| `backend/` | Imported by `api/index.js` and run as a serverless function on `/api/*` |
| Deep links | Rewritten to `index.html`, so `/legislative/ordinances/<id>` loads |

`VITE_API_BASE_URL` is **not** needed on Vercel: the frontend falls back to the relative
`/api` in a production build. Set it only when the API lives on another host, and remember
Vite bakes it into the bundle at build time.

Two things to know about serverless: `express-rate-limit` keeps its counters in memory, so
the 120/min and 40/min limits apply per warm instance rather than globally — use Vercel's
edge rate limiting if you need a hard guarantee. And Vercel's Hobby plan is for
non-commercial use; an official municipal site likely needs Pro.

To run the backend on a normal always-on host instead (Render, a VPS), nothing changes:
`npm start` in `backend/` still listens on `PORT`. Set `CORS_ORIGINS` to the site's origin
then — the default `http://localhost:5173` would block it — and point `VITE_API_BASE_URL`
at the API before building.

## Design decisions

- **An Express layer in the middle**, rather than calling Supabase from React. It's a second place where "published-only" is enforced, and it centralises rate limiting and input sanitising. It also leaves room to add caching without touching the frontend.
- **Category is a free-text filter.** The schema has no fixed category list. If the office settles on a set list (for example Environment, Public Safety, Finance), the filter can become a dropdown backed by a `categories` table.
- **Out of scope by design.** Creating, editing, approving or deleting records, comments and reactions, and user accounts all stay in the internal SB Office System.

## Team

A thesis for the degree of **Bachelor of Science in Information Technology**,
College of Computing and Information Sciences, **Bohol Island State University – Balilihan Campus**.

- Ferdinand Roy L. Lopez
- Shani A. Gementiza
- Christian C. Pagapong

Built for the **Sangguniang Bayan ng Balilihan, Bohol**.
