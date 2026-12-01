# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Everyday locals**: People in Indian cities looking for quiet, reliable neighborhood cafes, bakeries, tiffins, and comfort-food spots without loud crowds or social-media hype.
- **City travelers & explorers**: Visitors to Indian cities seeking authentic, locally vouched eateries and street-food stops rather than tourist traps.

## Product Purpose

OnSpot is an editorial, map-first food discovery atlas for hidden and underrated local spots across India ("Discover the spots locals quietly love."). Success means a visitor opens the map, narrows quickly by city, category, vibe tag, or proximity, sees exactly what to order and why locals vouch for a place, or gets an instant serendipitous pick ("Surprise me")—and can seamlessly suggest a new neighborhood favorite without friction.

## Positioning

Unlike star-rating aggregators or algorithm-driven directories (Google Maps, Zomato), OnSpot relies on strictly vetted, non-sponsored curation: every spot earns its place through specific, practical human recommendations—a concrete **"Best order"**, **"Known for"**, **"Vibe"**, and **"Why locals love it"** note—sourced from real personal and local-community consensus rather than paid placement or generic reviews.

## Operating Context

- **Primary usage**: Focused heavily on **mobile browsing** (one-handed discovery on the move via a touch-draggable bottom sheet, compact horizontal filter pills, and smooth map navigation) alongside full-screen desktop exploration.
- **Discovery flows**: Starts on an All India overview with city clusters, drills into a city shortlist sorted by distance (relative to geolocation when granted, or city center), supports instant cross-city search (`MapSearch`), random spot discovery (`Surprise me`), and one-tap external directions (`Google Maps`).
- **Community contribution**: Anyone can suggest a new spot via a seamless pin-picker modal (`+ Add spot`) without creating an account.

## Capabilities and Constraints

- **Geographic & pricing scope**: Currently scoped to **Indian cities** (`lat` 6.0–38.0, `lng` 68.0–98.0; price tiers `₹`, `₹₹`, `₹₹₹`).
- **Zero-login access**: Browsing and `+ Add spot` submissions require no user accounts or login.
- **Submission & moderation**: Submissions currently insert into Supabase with `status = 'pending'`; the long-term spot approval and moderation workflow (and any future account/approval decisions) is explicitly **undecided / deferred** for later.
- **Data & offline resilience**: Live approved spots load from Supabase (`public.outlets`), with automatic fallback to bundled local data (`src/data/outlets.js`) when Supabase is unavailable or unconfigured.
- **Hosting & monitoring**: Vite + React SPA with a `/health` serverless/middleware check (`api/health.js`, `vercel.json`, `vite.config.js`).

## Brand Commitments

- **Name**: OnSpot
- **Tagline**: "Discover the spots locals quietly love."
- **Assets**: Custom SVG pin mark (`src/components/OnSpotLogo.jsx`, `public/onspot-icon.svg`), synthesized Web Audio feedback with persistent mute toggle (`src/utils/sounds.js`), and editorial launch opener (`src/components/LaunchSplash.jsx`).

## Evidence on Hand

- **Curated catalog**: Seeded Supabase database (65 approved spots across Bengaluru, Mumbai, Hyderabad, and Kolkata) and local fallback dataset (`src/data/outlets.js`) sourced from personal curation and local community discussions (`r/bangalore`, `r/mumbai`, `r/mumbaiFood`, `r/hyderabad`, `r/kolkata`).
- **Database contract**: `supabase/schema.sql` enforcing required curation fields (`best_item`, `known_for`, `vibe`, `why_underrated >= 20 chars`).
- **Absences**: Do not fabricate user reviews, popularity ratings, opening hours, phone numbers, or real photographs that are not present in the dataset.

## Product Principles

1. **Opinionated utility over noisy scores**: Lead with *what to order* and *why locals love it*, never generic star ratings or fabricated popularity metrics.
2. **Mobile-first, map-first browsing**: Keep discovery fast and one-handed on mobile while letting the map stay the primary spatial canvas.
3. **Seamless, account-free contribution**: Keep finding and suggesting spots frictionless with zero login walls.
4. **Trust through real curation**: Reject paid hype and tourist-trap filler; keep data honest and fall back gracefully when offline.

## Accessibility & Inclusion

- Preserve `prefers-reduced-motion` support across the launch opener, map transitions, and sheet animations.
- Maintain accessible keyboard/screen-reader labels, focus rings, and touch-friendly controls (`1rem` mobile input sizing to avoid zoom, contained sheet scrolling).
