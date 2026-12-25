# Amrat College — Kano Official Web Portal

**Amrat College, Kano** — RC. 8157490 · *"Health is Wealth"*

A modern, mobile-first, tab-routed web application covering both arms of the institution:

- **Amrat College — Health Sciences & Technology** (Madobi L.G.A., adjacent Musubahu Petrol Station)
- **Nursery, Primary & Secondary School + Islamiyya** (Zuwo, Kiru L.G.A.)

## Features

- **Home** — hero slideshow (free Unsplash/Pexels photos, configured in `src/slides.js`; swap in real campus photos from `public/images/hero/` anytime), stats strip, dual-campus showcase, programmes, how-to-apply steps
- **Programs** — all 12 official Health Sciences course groups (14 track options) across ND, Diploma and Certificate credentials, with durations, study modes and entry requirements; "Select & Apply" pre-fills the admission form
- **Online Admissions** — 5-step wizard recreating the printed 2-page application form (Program & Session + passport upload → Section A → Section B → Educational Background & O-Level sittings → Declaration), with validation, auto-saved local drafts, optional certificate uploads, a printable application slip (incl. the "OFFICIAL USE ONLY" box), and persistence to **Google Sheets/Drive via Google Apps Script** (offline retry queue + visible sync status; no SQL/NoSQL database)
- **Admin Portal** — server-session-gated (Apps Script) view of submitted applications and Drive certificates, report-score editing, and per-student or class/term **release/revoke** controls; every action is written to the `audit_log` sheet
- **Result Checker** — parents verify with Student/Admission ID + PIN (or normalized parent email) and class/term/session; the full A4 report sheet (RC.8157490, constrained Head Teacher signature) is returned only when released, otherwise “Results not yet released” is shown. Demo: Student ID `AMCS/2026/001`, PIN `1234` (Fatima Auwal Bello, JSS 2, released) or tap **Load Demo Result**
- **Campuses & Contact** — both addresses, click-to-call, WhatsApp enquiry, email and a contact form

Brand colours from the official Amrat College logo: Deep Navy `#000B5C`, Medical Green `#0D8A43`, Accent Orange `#E86F1A`.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm test         # sync-core + outbox/retry + release-gating tests
```

Set `VITE_GOOGLE_APPS_SCRIPT_URL` to the deployed Apps Script web-app URL (see `GOOGLE_SHEETS_SETUP.md` and `google-apps-script/Code.gs`) so submissions, scores and releases persist to Google Sheets/Drive instead of waiting in the on-device retry queue.

Stack: Vite + Tailwind CSS + vanilla JavaScript (hash-tab routing, no framework).

## Deployment

Configured for **Cloudflare Workers** (static assets) via `wrangler.jsonc`:

- Build command: `npm run build` (outputs `dist/`)
- Deploy command: `npx wrangler deploy` (configured with `assets.directory: "./dist"` and `name: "amrat-college"`)

A `vercel.json` is also included for Vite deployments on Vercel (`npm run build`, `dist` output).

## Contact

- Email: amcohsat24@gmail.com
- Phone: 07061966143 · 07030582894
