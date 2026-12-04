import { useEffect } from "react";

import OnSpotLogo from "../components/OnSpotLogo";
import PageFooter from "../components/PageFooter";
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
                Vercel static hosting plus serverless endpoints for{" "}
                <code>/api/render</code> (per-route SSR meta, Open Graph &amp;
                crawler HTML injection), <code>/health</code> (5s Supabase
                probe, mirrored in Vite dev/preview middleware), and{" "}
                <code>/sitemap.xml</code>, alongside <code>@vercel/analytics</code>{" "}
                and <code>@vercel/speed-insights/react</code>.
              </dd>
            </div>
          </dl>

          <figure className="nerdly-diagram" aria-label="Code-splitting bundle budget diagram">
            <figcaption className="nerdly-diagram__caption">
              Bundle split — heavy map code never blocks / or /nerdly
            </figcaption>
            <div className="nerdly-bars">
              <div className="nerdly-bar-row">
                <div className="nerdly-bar-row__head">
                  <span>/ &amp; /nerdly entry</span>
                  <code>~195 kB (~64 kB gzip)</code>
                </div>
                <div className="nerdly-bar-track">
                  <span className="nerdly-bar-fill nerdly-bar-fill--accent" style={{ width: "18%" }} />
                </div>
              </div>
              <div className="nerdly-bar-row">
                <div className="nerdly-bar-row__head">
                  <span>/explore (lazy MapLibre + worker)</span>
                  <code>1.12 MB + 551 kB</code>
                </div>
                <div className="nerdly-bar-track">
                  <span className="nerdly-bar-fill" style={{ width: "100%" }} />
                </div>
              </div>
              <div className="nerdly-bar-row">
                <div className="nerdly-bar-row__head">
                  <span>AddSpotModal (on click)</span>
                  <code>9.3 kB</code>
                </div>
                <div className="nerdly-bar-track">
                  <span className="nerdly-bar-fill nerdly-bar-fill--accent" style={{ width: "4%" }} />
                </div>
              </div>
            </div>
          </figure>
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

          <figure className="nerdly-diagram" aria-label="Request and offline fallback flow diagram">
            <figcaption className="nerdly-diagram__caption">
              Data &amp; SSR pipeline — instant local hydration with 3s network cap
            </figcaption>
            <div className="nerdly-flow">
              <div className="nerdly-flow__node">
                <strong>Browser / Bot</strong>
                <span>/bengaluru/spot</span>
              </div>

              <svg viewBox="0 0 44 16" className="nerdly-flow__arrow" aria-hidden="true">
                <line x1="2" y1="8" x2="36" y2="8" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" className="nerdly-dash-line" />
                <polygon points="35,4 42,8 35,12" fill="#d93b2b" />
              </svg>

              <div className="nerdly-flow__node nerdly-flow__node--accent">
                <strong>api/render.js</strong>
                <span>SSR meta + HTML</span>
              </div>

              <svg viewBox="0 0 44 16" className="nerdly-flow__arrow" aria-hidden="true">
                <line x1="2" y1="8" x2="36" y2="8" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" className="nerdly-dash-line" />
                <polygon points="35,4 42,8 35,12" fill="#d93b2b" />
              </svg>

              <div className="nerdly-flow__branch">
                <div className="nerdly-flow__node">
                  <strong>Supabase REST</strong>
                  <span>3s timeout</span>
                </div>
                <div className="nerdly-flow__node nerdly-flow__node--muted">
                  <strong>Fallback</strong>
                  <span>localStorage + outlets.js</span>
                </div>
              </div>
            </div>
          </figure>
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
            <strong>Dual state persistence &amp; clean URLs:</strong> Active
            city, selected spot, category/tag filters, and map camera
            coordinates sync to <code>localStorage</code>{" "}
            (<code>onspot:explorer-state:v1</code>) and clean path URLs like{" "}
            <code>/bengaluru</code> and <code>/bengaluru/mara-coffee</code>{" "}
            (falling back to query parameters for cross-city search filters) via{" "}
            <code>history.replaceState</code>.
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
            <strong>Directions on Google Maps</strong> (paired with a compact
            inline share menu for Tweet, WhatsApp, and Copy link), and also
            appears in city list rows and search suggestions.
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
            <strong>Crawlability &amp; social previews (WhatsApp / X):</strong>{" "}
            Because a pure client-side SPA sends an empty{" "}
            <code>&lt;div id=&quot;root&quot;&gt;&lt;/div&gt;</code> to
            non-JavaScript bots and link scrapers, <code>vercel.json</code>{" "}
            routes page requests through <code>api/render.js</code> (bundling{" "}
            <code>dist/index.html</code>). It resolves the matching city or spot
            from Supabase/local data and injects route-specific{" "}
            <code>&lt;title&gt;</code>, <code>&lt;meta description&gt;</code>,{" "}
            <code>og:image</code> (<code>public/og-image.png</code>),{" "}
            <code>JSON-LD</code>, and semantic fallback HTML before sending the
            response—paired with clean <code>/&lt;city&gt;/&lt;spot&gt;</code>{" "}
            URLs and <code>/sitemap.xml</code>.
          </p>

          <figure className="nerdly-diagram" aria-label="P99 latency before and after fixes">
            <figcaption className="nerdly-diagram__caption">
              P99 tail-latency fixes — before and after
            </figcaption>
            <div className="nerdly-p99-grid">
              <div className="nerdly-p99-row">
                <span className="nerdly-p99-before">External Google Fonts</span>
                <span className="nerdly-p99-arrow" aria-hidden="true">→</span>
                <span className="nerdly-p99-after">Self-hosted .woff2</span>
              </div>
              <div className="nerdly-p99-row">
                <span className="nerdly-p99-before">217 kB SDK (no timeout)</span>
                <span className="nerdly-p99-arrow" aria-hidden="true">→</span>
                <span className="nerdly-p99-after">Direct fetch (3s cap)</span>
              </div>
              <div className="nerdly-p99-row">
                <span className="nerdly-p99-before">8s high-accuracy GPS</span>
                <span className="nerdly-p99-arrow" aria-hidden="true">→</span>
                <span className="nerdly-p99-after">3s coarse + 5m cache</span>
              </div>
              <div className="nerdly-p99-row">
                <span className="nerdly-p99-before">Sync pan writes</span>
                <span className="nerdly-p99-arrow" aria-hidden="true">→</span>
                <span className="nerdly-p99-after">350ms debounced sync</span>
              </div>
            </div>
          </figure>
        </section>
      </main>

      <PageFooter />
    </div>
  );
}
