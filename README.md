# AMCOHSAT Kano — Official Web Portal

**Amrat College of Health Sciences and Technology (AMCOHSAT, Kano)** — RC. 8157490 · *"Health is Wealth"*

A modern, mobile-first, tab-routed web application covering both arms of the institution:

- **College of Health Sciences & Technology** (Madobi L.G.A., adjacent Musubahu Petrol Station)
- **Nursery, Primary & Secondary School + Islamiyya** (Zuwo, Kiru L.G.A.)

## Features

- **Home** — hero slideshow (free Unsplash/Pexels photos, configured in `src/slides.js`; swap in real campus photos from `public/images/hero/` anytime), stats strip, dual-campus showcase, programmes, how-to-apply steps
- **Programs** — all 12 official Health Sciences course groups (14 track options) across ND, Diploma and Certificate credentials, with durations, study modes and entry requirements; "Select & Apply" pre-fills the admission form
- **Online Admissions** — 5-step wizard recreating the printed 2-page application form (Program & Session + passport upload → Section A → Section B → Educational Background & O-Level sittings → Declaration), with validation, auto-saved drafts, a printable application slip (incl. the "OFFICIAL USE ONLY" box), and an **Admin View** of submitted applications (stored in browser localStorage)
- **Result Checker** — Nursery/Primary/Secondary & Islamiyya report sheet with automatic totals/grades and print-to-PDF. Demo: Student ID `AMCS/2026/001` (Fatima Auwal Bello, JSS 2) or tap **Load Demo Result**
- **Campuses & Contact** — both addresses, click-to-call, WhatsApp enquiry, email and a contact form

Brand colours from the official crest: Deep Navy `#000B5C`, Medical Green `#0D8A43`, Accent Orange `#E86F1A`.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

Stack: Vite + Tailwind CSS + vanilla JavaScript (hash-tab routing, no framework).

## Deployment

Configured for **Cloudflare Workers** (static assets) via `wrangler.jsonc`:

- Build command: `npm run build` (outputs `dist/`)
- Deploy command: `npx wrangler deploy` (configured with `assets.directory: "./dist"` and `name: "amratmodelcollege"`)

A `vercel.json` is also included for Vite deployments on Vercel (`npm run build`, `dist` output).

## Contact

- Email: Amcohsat24@gmail.com
- Phone: 07061966143 · 07030582894
