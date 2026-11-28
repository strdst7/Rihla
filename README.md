# Umrah Companion

A mobile-first, installable pilgrimage workspace for Malaysian pilgrims. A personalised dashboard brings worship, visits, daily planning, and transport together without impersonating official booking services.

## Launch modules

- **Journey dashboard:** Gregorian and Hijri dates, a personalised itinerary, current city, prayer countdown, saved rail details, and an actionable daily plan.
- **Umrah checklist:** four preparation steps, seven Tawaf circuits, seven Sa’i passages, and Tahallul completion. All changes are saved.
- **Prayer & Quran:** Madinah/Makkah timetables calculated using Adhan’s Umm al-Qura method (including Ramadan Isha adjustment), date navigation, daily reading goals, a Qibla bearing with optional GPS, and a persistent tasbih counter.
- **Raudhah assistant:** manually recorded permit status, visit time, departure lead time, preparation checklist, in-app departure reminder, Nusuk handoff, and downloadable calendar reminders.
- **Mobility hub:** walking, ride, and inter-city train recommendations based on selected locations, group size, luggage, and reduced-walking preferences. Provider links and Google Maps directions open separately.

The first visit opens a clearly editable example journey. My Journey, Daily Plan, and the profile editor support the five launch modules. Personal records are not tickets or permits.

## Stack and storage

Next.js App Router, React, TypeScript, Tailwind CSS, responsive custom components, Lucide icons, Zod validation, and PostgreSQL through Drizzle ORM. Typography, photographs, and every Quran chapter are bundled locally.

A random HTTP-only cookie identifies the private guest workspace. Account-linked workspaces require a verified Supabase user on every read and update; the guest cookie alone cannot access one. Browser edits are also saved locally and synchronised after reconnecting. This MVP uses last-write-wins workspace snapshots, not collaborative editing.

## Setup

1. Install dependencies with `npm install`.
2. Configure `DATABASE_URL` for PostgreSQL. The sandbox already provides it.
3. Run `npx drizzle-kit push` against the prepared database.
4. Use `npm run dev` for local development or the platform-managed production preview.

`GET /api/health` verifies PostgreSQL connectivity. `GET /api/companion` opens the current workspace; `PUT /api/companion` validates and persists changes.

## Optional account sign-in

The app works without external credentials. To enable Google/Apple sign-in:

- Set **SUPABASE_URL** and **SUPABASE_PUBLISHABLE_KEY**. A public anon key is also supported through `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Never use a service-role key here.
- Set **APP_ORIGIN** to the deployed HTTPS origin, for example `https://companion.example.com`.
- Enable and configure Google and Apple providers in Supabase Auth. Add `APP_ORIGIN/auth/callback` to the allowed redirects and configure the provider-side Supabase callback URLs.
- Open Profile settings. Sign-in uses the server-side PKCE flow. A first-time account adopts its current guest workspace; an existing account restores its previously saved workspace.

The sandbox can validate guest isolation and configuration gating without real OAuth credentials. Provider consent flows require the deployment’s own configured accounts.

## PWA and reminders

The manifest includes standalone display and local app icons. A service worker caches the app shell, JavaScript, CSS, local fonts, hero imagery, and previously read Quran chapters. The first surah is pre-cached. Browser storage is not encrypted: avoid using a shared device for private travel information.

The Raudhah departure alert works while the app is open. ICS downloads include an alarm and can be imported into a device calendar for reminders while the app is closed. Firebase background push delivery and a reminder scheduler are not configured in this release.

## Content and integration boundaries

- Quran: 114 surahs / 6,236 verses. Arabic Uthmani text, Sahih International English, and Abdullah Muhammad Basmeih Malay translations, sourced from Al Quran Cloud (`quran-uthmani`, `en.sahih`, `ms.basmeih`). No runtime external Quran API dependency.
- Guidance: concise original checklists plus a link to IKHLAS. This is not an official IKHLAS content integration or a substitute for personal religious guidance.
- Photography: Tarik Sami (Pexels 33169796) and Yasir Gürbüz (Pexels 11259857).
- Prayer times are calculated estimates, not official mosque congregation schedules. Qibla is a true-north bearing, not a simulated live compass.
- Transport durations are estimates, not live fares or timetables. Nusuk, HHR, Careem, Bolt, and bus operators remain authoritative for availability, permit issuance, booking, and payment.

## Verification

Run `npx next typegen`, `npm exec tsc -- --noEmit --pretty false`, and `npm run build`. In this workspace the platform-managed preview also checks `/api/health`.

With the preview running, install the Playwright browser using `npx playwright install --with-deps chromium`, then run `node tests/smoke.mjs`. Set `TEST_URL` to test another origin. Smoke checks cover the core modules, persistence, calendar export, real Quran pagination, responsive layouts, and independent browser workspaces. Run `node tests/offline.mjs` to verify first-visit offline availability and reconnection sync. Screenshots are written to `.screenshots/`.
