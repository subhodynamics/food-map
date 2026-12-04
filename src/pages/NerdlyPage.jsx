import { useEffect } from "react";

import OnSpotLogo from "../components/OnSpotLogo";
import "../styles/pages.css";
import { navigateTo } from "../utils/navigation";
import { applySeoMeta } from "../utils/seo";

export default function NerdlyPage() {
  useEffect(() => {
    applySeoMeta({
      title: "Nerdly — How OnSpot Is Built",
      description:
        "Technical breakdown of OnSpot: React + Vite code splitting, direct Supabase PostgREST client, MapLibre GL + Photon geocoding, Web Audio synthesis, and load-time fixes.",
      canonicalPath: "/nerdly",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: "Nerdly — How OnSpot Is Built",
        url: `${window.location.origin}/nerdly`,
        description:
          "Architecture, database design, and engineering notes behind OnSpot."
      }
    });
  }, []);

  return (
    <div className="editorial-page">
      <header className="editorial-header">
        <div className="editorial-header__inner">
          <a
            href="/"
            onClick={event => navigateTo("/", event)}
            className="editorial-brand-link"
            aria-label="OnSpot home"
          >
            <OnSpotLogo />
          </a>

          <nav className="editorial-nav" aria-label="Primary">
            <a
              href="/"
              onClick={event => navigateTo("/", event)}
              className="editorial-nav__link"
            >
              Home
            </a>
            <a
              href="/explore"
              onClick={event => navigateTo("/explore", event)}
              className="editorial-nav__cta"
            >
              Open map
            </a>
          </nav>
        </div>
      </header>

      <main className="nerdly-main">
        <h1 className="nerdly-title">Nerdly — how OnSpot is built</h1>
        <p className="nerdly-lead">
          I wanted a food map I could trust when I am hungry in a new part of
          town—fast on a phone, with real local recommendations instead of 4.2-star
          noise. Here is the architecture behind OnSpot, how the pieces fit
          together, and the technical problems we solved along the way.
        </p>

        <section className="nerdly-block">
          <h2>What I built</h2>
          <p>
            OnSpot is a curated map of neighborhood cafes, bakeries, tiffin
            counters, and local kitchens across Indian cities (Bengaluru, Mumbai,
            Hyderabad, and Kolkata). Every pin skips generic star scores and
            focuses on four practical fields: <strong>Best order</strong>,{" "}
            <strong>Known for</strong>, <strong>Vibe</strong>, and{" "}
            <strong>Why locals love it</strong>.
          </p>
          <p>
            Visitors can browse by city, filter by category or vibe tag, pick a
            random spot with <strong>Surprise me</strong>, or drop a pin to
            suggest a new place with zero sign-up required.
          </p>
        </section>

        <section className="nerdly-block">
          <h2>Architecture &amp; stack</h2>
          <dl className="nerdly-specs">
            <div className="nerdly-spec-row">
              <dt>Frontend &amp; Fonts</dt>
              <dd>
                React 18 + Vite 7 with plain CSS custom properties, self-hosted{" "}
                <code>@fontsource/dm-sans</code> Latin <code>.woff2</code>{" "}
                subsets, and <code>React.lazy</code> splitting on{" "}
                <code>/explore</code> and <code>AddSpotModal</code> so{" "}
                <code>/</code> and <code>/nerdly</code> stay ~192 kB JS (~63 kB
                gzip) without loading WebGL map libraries upfront.
              </dd>
            </div>
            <div className="nerdly-spec-row">
              <dt>Map Engine</dt>
              <dd>
                <code>maplibre-gl</code> with an explicit Vite Web Worker (
                <code>maplibre-gl-worker.mjs</code>), switching across Carto
                (Voyager / Dark Matter) and OpenFreeMap (Positron / Liberty)
                vector styles, plus automatic fallback to OpenStreetMap raster
                tiles.
              </dd>
            </div>
            <div className="nerdly-spec-row">
              <dt>Search &amp; Geocoding</dt>
              <dd>
                Search resolves local cities and curated spots in-memory first,
                then cascades to Photon (<code>photon.komoot.io</code>) and
                OpenStreetMap Nominatim for neighborhood lookup.
              </dd>
            </div>
            <div className="nerdly-spec-row">
              <dt>Directions Handoff</dt>
              <dd>
                Builds <code>google.com/maps/dir/?api=1</code> URLs from{" "}
                <code>name, neighborhood, city</code> (falling back to{" "}
                <code>lat, lng</code>) so Google resolves the verified entrance
                without Google Maps SDK billing.
              </dd>
            </div>
            <div className="nerdly-spec-row">
              <dt>Database &amp; RLS</dt>
              <dd>
                Supabase Postgres (<code>public.outlets</code>) queried over a
                direct REST client (<code>src/lib/supabase.js</code>) with
                database checks for India coordinates (<code>lat</code> 6–38,{" "}
                <code>lng</code> 68–98), price tiers (<code>₹</code>–
                <code>₹₹₹</code>), and minimum 20-character curation notes.
              </dd>
            </div>
            <div className="nerdly-spec-row">
              <dt>Hosting &amp; Telemetry</dt>
              <dd>
                Vercel for static hosting, serverless endpoints for{" "}
                <code>/health</code> (5s Supabase probe, mirrored in Vite
                dev/preview middleware) and <code>/sitemap.xml</code>, plus{" "}
                <code>@vercel/analytics</code> and{" "}
                <code>@vercel/speed-insights/react</code> for Core Web Vitals.
              </dd>
            </div>
          </dl>
        </section>

        <section className="nerdly-block">
          <h2>Database, caching &amp; submissions</h2>
          <p>
            To keep map startup fast, <code>outletsService</code> loads in two
            stages: first a lightweight summary query across approved spots to
            build city counts and global search, then full spot details per{" "}
            <code>city_slug</code> cached in memory inside{" "}
            <code>useOutlets</code>.
          </p>
          <p>
            Row-Level Security lets anonymous visitors <code>SELECT</code> only
            rows where <code>status = &apos;approved&apos;</code> and{" "}
            <code>INSERT</code> new submissions strictly with{" "}
            <code>status = &apos;pending&apos;</code>. Because anonymous users
            cannot read back pending rows, inserts send{" "}
            <code>Prefer: return=minimal</code> while a honeypot field,
            duplicate-name index (<code>23505</code>), and 4-tag cap guard
            submission quality.
          </p>
        </section>

        <section className="nerdly-block">
          <h2>Spatial math, state &amp; Web Audio</h2>
          <p>
            <strong>Client-side sorting:</strong> Distance sorting uses the
            Haversine formula (<code>earthRadiusKm = 6371</code>) calculated
            locally against browser geolocation when granted, or the active
            city&apos;s centroid when location is declined.
          </p>
          <p>
            <strong>Dual state persistence:</strong> Active city, selected spot,
            category/tag filters, and map camera coordinates sync to both{" "}
            <code>URLSearchParams</code> and <code>localStorage</code>{" "}
            (<code>onspot:explorer-state:v1</code>) via{" "}
            <code>history.replaceState</code> so refreshes stay in place.
          </p>
          <p>
            <strong>Synthesized sound:</strong> Instead of shipping MP3 files,{" "}
            <code>src/utils/sounds.js</code> synthesizes subtle click and
            marimba-style Surprise Me chimes using Web Audio oscillators and a
            swept lowpass filter, paired with a persistent mute toggle.
          </p>
        </section>

        <section className="nerdly-block">
          <h2>Design &amp; engineering issues we solved</h2>
          <p>
            <strong>Animated flow storytelling &amp; best-order hierarchy:</strong>{" "}
            On <code>/</code>, an interactive <code>FlowShowcase</code> cycles
            through all four product flows (Best order, Find place, Surprise me,
            and Add spot) with minimal copy and <code>prefers-reduced-motion</code>{" "}
            support. Inside <code>/explore</code>, <strong>Best thing to order</strong>{" "}
            sits directly below each spot name and above{" "}
            <strong>Directions on Google Maps</strong>, and also appears in city
            list rows and search suggestions.
          </p>
          <p>
            <strong>Slow initial loads &amp; P99 tail latency:</strong>{" "}
            Initially all routes lagged—<code>@supabase/supabase-js</code> added
            ~217 kB to the entry bundle, queries had no timeout, external Google
            Fonts added two network hops, indoor high-accuracy GPS stalled up to
            8s, rapid map panning wrote synchronously to{" "}
            <code>localStorage</code>/<code>replaceState</code>,{" "}
            <code>AddSpotModal</code> loaded eagerly, and Carto tile stalls
            waited 4.5s before falling back.
            <br />
            <em>Fix:</em> Replaced the Supabase SDK with a direct PostgREST{" "}
            <code>fetch</code> helper and a 3s <code>AbortController</code>{" "}
            timeout (cutting entry JS from ~411 kB to ~192 kB), self-hosted{" "}
            <code>DM Sans</code>, added a 5-minute freshness TTL to{" "}
            <code>onspot:summary-cache:v1</code>, switched geolocation to coarse
            mode (<code>enableHighAccuracy: false</code>, 3s timeout, 5-min
            cache), debounced camera persistence by 350ms, lazy-loaded{" "}
            <code>AddSpotModal</code>, preconnected to{" "}
            <code>basemaps.cartocdn.com</code>, cut tile fallback to 2.5s, and
            idle-preloaded <code>/explore</code> from <code>/</code>.
          </p>
          <p>
            <strong>Mobile overflow &amp; sheet ergonomics:</strong> On narrow
            phones, CSS Grid tracks without <code>min-width: 0</code> let
            scrollable city bars blow out page width, while full-screen maps can
            hide pins behind bottom sheets. Scoping <code>min-width: 0</code>{" "}
            and <code>overflow-x: clip</code> fixed mobile sizing,{" "}
            <code>FoodMap</code> adapts camera padding dynamically, and the
            bottom sheet uses <code>1rem</code> inputs to prevent iOS Safari
            zoom.
          </p>
          <p>
            <strong>Offline resilience:</strong> Whenever Supabase env vars are
            absent or a live query fails/times out, <code>outletsService</code>{" "}
            falls back transparently to the bundled dataset in{" "}
            <code>src/data/outlets.js</code> so browsing never breaks.
          </p>
          <p>
            <strong>Scroll lock vs. scrollable pages:</strong> Locking{" "}
            <code>overflow: hidden</code> globally for the map broke vertical
            scrolling on <code>/</code> and <code>/nerdly</code>. Scoping the
            lock strictly to <code>body.explorer-route</code> solved both.
          </p>
          <p>
            <strong>Crawlability:</strong> Splitting <code>/</code> away from
            the <code>maplibre-gl</code> explorer bundle, removing the blocking
            intro splash, and adding dynamic meta tags, JSON-LD, and{" "}
            <code>/sitemap.xml</code> made the site fast and readable for
            search engines.
          </p>
        </section>
      </main>
    </div>
  );
}
