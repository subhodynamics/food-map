# OnSpot

**Discover the spots locals quietly love.**

OnSpot is an editorial, map-first food discovery atlas for underrated neighborhood eateries, cafés, bakeries, and street-food stops across India. Instead of star ratings, popularity algorithms, or sponsored listings, every place leads with practical human notes: **what to order**, **what it's known for**, **the vibe**, and **why locals vouch for it**.

---

## Features

- **Map-First Discovery**: Opens on an All India overview with city clusters and drills down into city shortlists sorted by distance from your location (with graceful fallback to the city center).
- **Editorial Spot Cards**: Each spot highlights a concrete **Best order**, **Known for**, **Vibe**, **Why locals love it**, price tier (`₹` Budget · `₹₹` Moderate · `₹₹₹` Treat), next/previous browsing, and one-tap **Google Maps** directions.
- **Instant Cross-City Search**: Search across curated spots, neighborhoods, categories, and signature items—or jump to any locality via [Photon](https://photon.komoot.io/) geocoding.
- **Category & Vibe Filtering**: Narrow results by category (Coffee, Bakery, Breakfast, Street Food, South Indian, Coastal, Irani Cafe, Biryani, and more) and top city-specific vibe tags.
- **Surprise Me**: Picks a random spot in your current filter/city (or across curated cities) for zero-decision exploring.
- **Account-Free Community Submissions (`+ Add spot`)**: Suggest a new spot anywhere in India (`lat` 6.0–38.0, `lng` 68.0–98.0) using an interactive draggable-pin picker—no login required. Submissions enter Supabase as `pending` for review.
- **Switchable Map Styles**: Toggle between **Atlas** (OpenFreeMap Liberty), **Crisp** (CARTO Voyager), **Minimal** (OpenFreeMap Positron), and **Night** (CARTO Dark Matter), with an OpenStreetMap raster fallback.
- **Mobile-First & Tactile UX**: Touch-draggable bottom sheet for one-handed mobile browsing, `prefers-reduced-motion` support across the launch opener and transitions, and subtle Web Audio sound feedback with a mute toggle.
- **Automatic Local Fallback**: Works out of the box without a backend by falling back to the bundled starter dataset (`src/data/outlets.js`) whenever Supabase is unconfigured or unreachable.

---

## Tech Stack

- **Frontend**: [React 18](https://react.dev/) + [Vite 7](https://vite.dev/)
- **Mapping & Geocoding**: [MapLibre GL JS](https://maplibre.org/) (OpenFreeMap & CARTO vector styles) + Photon geocoder
- **Backend & Database**: [Supabase](https://supabase.com/) (Postgres + Row-Level Security)
- **Deployment & Monitoring**: [Vercel](https://vercel.com/) (`vercel.json` + `/health` endpoint via `api/health.js`)

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### 1. Install dependencies

```bash
npm install
```

### 2. Run locally (works without Supabase)

```bash
npm run dev
```

When no Supabase environment variables are set, OnSpot automatically loads the bundled starter catalog in [`src/data/outlets.js`](src/data/outlets.js) (22 curated spots in Bengaluru). Note that `+ Add spot` submissions require Supabase to be configured.

### 3. Optional: Connect Supabase for live data & community submissions

1. Copy the example environment file:

   ```bash
   cp .env.example .env
   ```

2. Add your Supabase project credentials to `.env`:

   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
   ```

3. Run [`supabase/schema.sql`](supabase/schema.sql) in your Supabase **SQL Editor** to create the `public.outlets` table, constraints, indexes, and Row-Level Security policies (`anon` can read `approved` spots and submit `pending` spots).

4. *(Optional)* Seed the starter spots into Supabase using your secret `service_role` key (keep this key local only and never expose it in `VITE_*` client variables):

   ```bash
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co \
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key \
   node scripts/seedOutlets.mjs
   ```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server with `/health` middleware |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally with `/health` middleware |
| `npm run lint` | Run ESLint across the codebase |

---

## Health Check Endpoint

Both local Vite (`dev` / `preview`) and Vercel deployments (`vercel.json` rewrite) expose `GET /health` (and `HEAD /health`):

- Returns `200 OK` with `database: "connected"` when Supabase responds, or `database: "not_configured"` when running in local-fallback mode.
- Returns `503 Service Unavailable` (`status: "degraded"`) if Supabase is configured but unreachable or timing out.

---

## Project Structure

```text
├── api/
│   └── health.js                 # /health check handler (Vercel + Vite middleware)
├── public/
│   └── onspot-icon.svg           # Brand mark icon
├── scripts/
│   └── seedOutlets.mjs           # Seeds starter spots from src/data/outlets.js to Supabase
├── supabase/
│   └── schema.sql                # Postgres table, validation constraints, and RLS policies
├── src/
│   ├── assets/                   # Map marker builders and SVG icons
│   ├── components/
│   │   ├── map/FoodMap.jsx       # MapLibre canvas, clusters, style switcher, audio toggle
│   │   ├── panel/
│   │   │   ├── DiscoveryPanel.jsx # Mobile bottom sheet / desktop sidebar shortlist & filters
│   │   │   └── SpotDetailCard.jsx # Editorial spot details and directions
│   │   ├── AddSpotModal.jsx      # Account-free spot submission modal with draggable pin
│   │   ├── LaunchSplash.jsx      # Editorial intro overlay (respects reduced motion)
│   │   ├── MapSearch.jsx         # Spot, city, and Photon place search
│   │   └── OnSpotLogo.jsx        # Brand mark & wordmark
│   ├── constants/                # Category themes/icons and explorer defaults
│   ├── data/outlets.js           # Bundled fallback dataset
│   ├── hooks/                    # Geolocation, outlets fetching, and filtering hooks
│   ├── lib/supabase.js           # Optional Supabase client initialization
│   ├── services/outletsService.js # Supabase queries, fallback logic, and submissions
│   ├── styles/map.css            # Application & responsive sheet styles
│   ├── utils/                    # Distance, city normalization, mapping, audio, directions
│   ├── App.jsx                   # Top-level state and discovery orchestration
│   └── main.jsx                  # React entry point
├── .env.example                  # Environment variable template
├── PRODUCT.md                    # Product positioning, principles, and constraints
├── vercel.json                   # /health rewrite configuration
└── vite.config.js                # Vite config with local /health middleware
```
