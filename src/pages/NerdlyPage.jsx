import { useEffect } from "react";

import {
  BundleSplitDiagram,
  DataPipelineDiagram,
  DistanceAndUrlDiagram,
  MobileAndPinsDiagram
} from "../components/NerdlyDiagrams";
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
        <h1 className="nerdly-title">Nerdly: how OnSpot is built</h1>
        <p className="nerdly-lead">
          I wanted a food map I could trust when I am hungry in a new part of
          town: fast on a phone, with real local recommendations and zero
          4.2-star noise. Here is how OnSpot works under the hood, written in
          plain terms, along with the engineering problems we ran into and
          fixed.
        </p>

        <section className="nerdly-block">
          <h2>What OnSpot does</h2>
          <p>
            OnSpot is a curated map of neighborhood cafes, bakeries, tiffin
            counters, and local kitchens across Indian cities (Bengaluru, Mumbai,
            Hyderabad, and Kolkata). Every pin skips generic star scores and
            focuses on four practical notes: <strong>Best order</strong>,{" "}
            <strong>Known for</strong>, <strong>Vibe</strong>, and{" "}
            <strong>Why locals love it</strong>.
          </p>
          <p>
            Visitors can browse by city, filter by food category or vibe tag,
            pick a random spot with <strong>Surprise me</strong>, or drop a pin
            to suggest a new place with no account required.
          </p>
        </section>

        <section className="nerdly-block">
          <h2>How the pieces fit together</h2>
          <dl className="nerdly-specs">
            <div className="nerdly-spec-row">
              <dt>Pages &amp; fonts</dt>
              <dd>
                Built with React 18 and Vite 7. All pages share one color palette
                in <code>src/index.css</code> and bundle the <code>DM Sans</code>{" "}
                font files directly inside the app so your browser does not wait
                on Google Fonts. The home page (<code>/</code>) and this page (
                <code>/nerdly</code>) download only ~209 kB of JavaScript (~67 kB
                compressed), while the heavy map code loads only when you open{" "}
                <code>/explore</code>.
              </dd>
            </div>
            <div className="nerdly-spec-row">
              <dt>Interactive map</dt>
              <dd>
                Powered by <code>maplibre-gl</code>, which draws crisp vector
                streets and labels inside a background browser thread so panning
                stays smooth. You can switch between four map styles from Carto
                and OpenFreeMap. If a style server fails or stalls past 2.5
                seconds, OnSpot switches automatically to standard OpenStreetMap
                map tiles.
              </dd>
            </div>
            <div className="nerdly-spec-row">
              <dt>Search</dt>
              <dd>
                Typing in the search box checks OnSpot&apos;s built-in list of
                cities and spots first for instant matches. If you search for an
                unlisted neighborhood or street, it asks Photon (and
                OpenStreetMap Nominatim as a backup) to look up the coordinates.
              </dd>
            </div>
            <div className="nerdly-spec-row">
              <dt>Directions</dt>
              <dd>
                Tapping Directions builds a standard Google Maps link using the
                place&apos;s name, neighborhood, and city (with coordinates as a
                backup). Google Maps resolves the exact entrance without OnSpot
                needing a paid Google Maps API key.
              </dd>
            </div>
            <div className="nerdly-spec-row">
              <dt>Database &amp; safety checks</dt>
              <dd>
                Approved spots live in a Supabase Postgres database queried over
                plain web requests (<code>src/lib/supabase.js</code>). Database
                rules check that every pin sits within India (latitude 6 to 38,
                longitude 68 to 98), uses a valid price tier (<code>₹</code> to{" "}
                <code>₹₹₹</code>), and includes at least 20 characters explaining
                why locals like the place.
              </dd>
            </div>
            <div className="nerdly-spec-row">
              <dt>Hosting &amp; health checks</dt>
              <dd>
                Hosted on Vercel with three lightweight server endpoints:{" "}
                <code>/api/render</code> fills in page titles and preview cards
                when links are shared on WhatsApp or X, <code>/health</code>{" "}
                checks database connectivity within 5 seconds, and{" "}
                <code>/sitemap.xml</code> lists every city and spot for search
                engines.
              </dd>
            </div>
          </dl>

          <BundleSplitDiagram />
        </section>

        <section className="nerdly-block">
          <h2>Loading spots, caching &amp; community submissions</h2>
          <p>
            To keep startup fast, the map loads data in two steps. First it
            fetches a small summary of all approved spots so city counts and
            search work right away, then it downloads full notes only for the
            city you open and keeps them cached in memory.
          </p>

          <DataPipelineDiagram />
          <p>
            Database permissions allow public visitors to read only{" "}
            <code>approved</code> spots and submit new suggestions marked as{" "}
            <code>pending</code> for review. Because visitors cannot read
            unapproved rows back, submissions use a write-only request alongside
            a hidden spam-trap field, duplicate-name checks, and a 4-tag limit.
          </p>
        </section>

        <section className="nerdly-block">
          <h2>Distance math, saved state &amp; browser audio</h2>
          <p>
            <strong>Sorting by distance:</strong> Distances are calculated in
            your browser along the curve of the Earth (the Haversine formula)
            from your location when shared, or from the city&apos;s center when
            location access is off.
          </p>
          <p>
            <strong>Remembering your view &amp; clean links:</strong> Your
            selected city, active spot, filters, and map position stay saved in
            your browser and reflected in clean web addresses like{" "}
            <code>/bengaluru/mara-coffee</code>. Refreshing or sharing the link
            reopens the exact same spot.
          </p>
          <p>
            <strong>Built-in sound effects:</strong> OnSpot generates its button
            clicks and Surprise Me chimes directly in the browser using Web Audio
            tones, avoiding extra audio file downloads and respecting a mute
            toggle saved in your browser.
          </p>

          <DistanceAndUrlDiagram />
        </section>

        <section className="nerdly-block">
          <h2>Problems we ran into and fixed</h2>
          <p>
            <strong>Putting &quot;Best order&quot; first:</strong> On{" "}
            <code>/</code>, an interactive preview card cycles through the four
            core flows (Best order, Find place, Surprise me, and Add spot).
            Inside <code>/explore</code>, <strong>Best thing to order</strong>{" "}
            sits right under each spot name and above{" "}
            <strong>Directions on Google Maps</strong>, next to a compact share
            menu for X, WhatsApp, and copying the link.
          </p>
          <p>
            <strong>Slow first loads on mobile networks:</strong> Early versions
            bundled a 217 kB database SDK with no request timeout, fetched fonts
            from Google, and waited up to 8 seconds for exact indoor GPS. Map
            panning also saved coordinates on every frame, and stalled map tiles
            waited 4.5 seconds before switching to a backup.
            <br />
            <em>How we fixed it:</em> We replaced the SDK with a plain fetch
            call capped at 3 seconds, bundled the font locally, and cached city
            summaries for 5 minutes. Geolocation now asks for a quick
            approximate fix (3-second limit), map coordinates save 350ms after
            you stop panning, tile fallback kicks in after 2.5 seconds, and{" "}
            <code>/explore</code> preloads while the home page sits idle.
          </p>
          <p>
            <strong>Mobile layout, smooth dragging &amp; thumb targets:</strong>{" "}
            On narrow screens, horizontal city pills used to push page width past
            the viewport, and dragging the bottom sheet triggered full list
            redraws on every frame. Constraining grid widths and updating sheet
            height inside the browser&apos;s animation loop keeps dragging smooth.
            The layout tracks the top bar&apos;s height so zoom and layer buttons
            stay clear of the search box and hide when the sheet opens
            full-height, while <code>1rem</code> inputs prevent iOS Safari
            auto-zoom and mobile buttons keep 36px to 44px tap targets.
          </p>
          <p>
            <strong>Keeping map pins steady:</strong> Filtering and distance
            calculations stay cached in memory unless the city or active filter
            actually changes, and the map updates only added or removed pins so
            opening the Add Spot modal or resizing the bottom sheet leaves
            existing pins undisturbed.
          </p>

          <MobileAndPinsDiagram />
          <p>
            <strong>Keyboard navigation, focus safety &amp; Night mode:</strong>{" "}
            Arrow keys step through search suggestions, the home-page preview
            tabs, and the spot share menu. Opening <code>+ Add spot</code> keeps{" "}
            <code>Tab</code> focus inside the form, restores focus to the
            button you clicked on close, announces validation errors to screen
            readers, and backs up the pin-picker map with the same 2.5-second
            OpenStreetMap fallback. Users with reduced-motion settings enabled
            keep smooth state changes without decorative pulses or spins, and
            picking the <code>Night</code> map style turns floating cards,
            search, and controls dark to match the night basemap.
          </p>
          <p>
            <strong>Offline resilience &amp; page scrolling:</strong> Whenever the
            live database is unreachable or unconfigured, <code>outletsService</code>{" "}
            falls back transparently to the curated starter dataset in{" "}
            <code>src/data/outlets.js</code>. Meanwhile, locking scroll strictly
            to the map page keeps <code>/</code> and <code>/nerdly</code> free
            to scroll normally.
          </p>
          <p>
            <strong>Link previews for WhatsApp, X &amp; Google:</strong> A
            normal client-side app sends an empty page skeleton to link
            scrapers. Vercel routes page requests through{" "}
            <code>api/render.js</code>, which looks up the city or spot in the
            URL and fills in the right title, description, preview image (
            <code>public/og-image.png</code>), and structured metadata before
            sending the HTML.
          </p>

          <figure className="nerdly-diagram" aria-label="Tail-latency fixes before and after">
            <figcaption className="nerdly-diagram__caption">
              Speed fixes: before and after
            </figcaption>
            <div className="nerdly-p99-grid">
              <div className="nerdly-p99-row">
                <span className="nerdly-p99-before">External Google Fonts</span>
                <span className="nerdly-p99-arrow" aria-hidden="true">→</span>
                <span className="nerdly-p99-after">Bundled .woff2 fonts</span>
              </div>
              <div className="nerdly-p99-row">
                <span className="nerdly-p99-before">217 kB SDK (no timeout)</span>
                <span className="nerdly-p99-arrow" aria-hidden="true">→</span>
                <span className="nerdly-p99-after">Plain fetch (3s cap)</span>
              </div>
              <div className="nerdly-p99-row">
                <span className="nerdly-p99-before">8s exact GPS wait</span>
                <span className="nerdly-p99-arrow" aria-hidden="true">→</span>
                <span className="nerdly-p99-after">3s quick location + 5m cache</span>
              </div>
              <div className="nerdly-p99-row">
                <span className="nerdly-p99-before">Save on every map pan</span>
                <span className="nerdly-p99-arrow" aria-hidden="true">→</span>
                <span className="nerdly-p99-after">Save 350ms after pause</span>
              </div>
            </div>
          </figure>
        </section>
      </main>

      <PageFooter />
    </div>
  );
}
