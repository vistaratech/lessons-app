# Lesson Register

A mobile-friendly lesson tracking web app for a teacher — logs which
topic was taught to which class/subject on which date, with a weekly
timetable, a syllabus-coverage tracker, and a "scan a notebook page"
feature that reads handwritten entries with Claude.

## Run it locally

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`. The register, timetable, and syllabus
tabs all work immediately — they save to the browser's `localStorage`,
so data stays on this device only (see "About the data" below).

## Deploy it for real (so the teacher can open it on her phone)

The easiest path is **Vercel**, since the scan feature is written as a
Vercel serverless function (`api/scan.js`) with no extra setup:

1. Push this folder to a GitHub repo.
2. Import the repo at [vercel.com](https://vercel.com) — it auto-detects
   the Vite project, no config needed.
3. In the Vercel project's **Settings → Environment Variables**, add:
   - `ANTHROPIC_API_KEY` — your key from
     [console.anthropic.com](https://console.anthropic.com)
4. Deploy. You'll get a permanent `https://your-app.vercel.app` link —
   that's what she opens on her phone browser and can bookmark/
   "Add to Home Screen" like an app.

Netlify or your own server also work for the frontend, but you'd need
to rewrite `api/scan.js` as a Netlify Function / small Express route —
the logic inside is the same either way.

**Without a deployed `/api/scan` endpoint and API key, everything works
except the camera-scan feature** — logging lessons manually, the
timetable, and the syllabus tracker don't need it at all.

## About the data

Lessons, the timetable, and syllabus plans are stored in the browser's
`localStorage` (see `src/lib/storage.js`) — private to whichever
device/browser she uses, with no login and no account. That matches
what was asked for (private, teacher-only, simple fields).

If you later want this to sync across her phone *and* a school
computer, that needs a real backend + a lightweight login (even just a
PIN) so both devices read/write the same store instead of each having
their own `localStorage`. Happy to help set that up when you're ready
— it's a bigger step than this project needs right now.

## Project structure

```
src/
  App.jsx        — the whole app (all three tabs, forms, scan flow)
  lib/storage.js — localStorage wrapper
  main.jsx       — React entry point
  index.css      — Tailwind
api/
  scan.js        — serverless proxy that calls Claude for the scan feature
```
