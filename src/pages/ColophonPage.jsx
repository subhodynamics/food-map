import { useEffect } from "react";

import OnSpotLogo from "../components/OnSpotLogo";
import "../styles/pages.css";
import { navigateTo } from "../utils/navigation";
import { applySeoMeta } from "../utils/seo";

export default function ColophonPage() {
  useEffect(() => {
    applySeoMeta({
      title: "How OnSpot Is Built — Design, Tech & Lessons Learned",
      description:
        "How I built OnSpot: the stack, the design decisions, and the technical and SEO problems we ran into and fixed along the way.",
      canonicalPath: "/colophon",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: "How OnSpot Is Built",
        url: `${window.location.origin}/colophon`,
        description:
          "Behind the scenes of building OnSpot, a curated Indian food spot map."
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

      <main className="colophon-main">
        <h1 className="colophon-title">How OnSpot is built</h1>
        <p className="colophon-lead">
          I wanted a food map I could actually trust when I am hungry in a new
          part of town—something fast on a phone, without fake 4.5-star ratings
          or paid reels. Here is what I built, how it works under the hood, and
          the problems we hit and fixed along the way.
        </p>

        <section className="colophon-block">
          <h2>What I built</h2>
          <p>
            OnSpot is a curated map of neighborhood cafes, bakeries, tiffin
            counters, and local kitchens across Indian cities (starting with
            Bengaluru, Mumbai, Hyderabad, and Kolkata). Every pin skips noisy
            star scores and instead tells you four useful things: what to order,
            what the place is known for, the vibe, and why locals keep going
            back.
          </p>
          <p>
            Anyone can open a city, filter by craving or vibe, hit{" "}
            <strong>Surprise me</strong> for a quick pick, or add a new spot
            without creating an account. When you are ready to head out, one tap
            hands off directly to Google Maps for directions.
          </p>
        </section>

        <section className="colophon-block">
          <h2>How I built it (the stack)</h2>
          <dl className="colophon-specs">
            <div className="colophon-spec-row">
              <dt>Frontend</dt>
              <dd>
                React 18 and Vite 7 with plain CSS custom properties—no heavy UI
                framework.
              </dd>
            </div>
            <div className="colophon-spec-row">
              <dt>Map &amp; Search</dt>
              <dd>
                MapLibre GL with Carto / OpenFreeMap styles (and OpenStreetMap
                raster fallback), plus Photon and Nominatim for neighborhood
                lookup.
              </dd>
            </div>
            <div className="colophon-spec-row">
              <dt>Directions</dt>
              <dd>
                Smart Google Maps links (<code>maps/dir/?api=1</code>) built
                from the spot name, neighborhood, and city—no Google Maps API
                key or billing needed.
              </dd>
            </div>
            <div className="colophon-spec-row">
              <dt>Database</dt>
              <dd>
                Supabase (<code>public.outlets</code>) storing approved spots
                and queuing new community submissions as <code>pending</code>.
              </dd>
            </div>
            <div className="colophon-spec-row">
              <dt>Hosting &amp; Checks</dt>
              <dd>
                Vercel for static hosting, plus serverless endpoints for{" "}
                <code>/health</code> and <code>/sitemap.xml</code>.
              </dd>
            </div>
          </dl>
        </section>

        <section className="colophon-block">
          <h2>Design decisions</h2>
          <p>
            <strong>Phone-first before desktop:</strong> Most people look up a
            food spot while already outside on their phone. The map uses a
            draggable bottom sheet (collapsed, half, or full height), compact
            horizontal filter pills, and <code>1rem</code> inputs so mobile
            browsers don&apos;t zoom in when you type.
          </p>
          <p>
            <strong>Quiet details over clutter:</strong> Instead of fake photos
            or busy map badges, the UI leans on clear typography, high-contrast
            borders, synthesized Web Audio click feedback (with a mute button),
            and full support for <code>prefers-reduced-motion</code>.
          </p>
        </section>

        <section className="colophon-block">
          <h2>Issues we ran into &amp; how we solved them</h2>

          <p>
            <strong>1. Search engines couldn&apos;t read a map-only app:</strong>{" "}
            Originally the homepage went straight into a launch animation and a
            full-screen WebGL map, leaving Google with almost zero text to index
            and forcing every visitor to download <code>maplibre-gl</code>{" "}
            upfront.
            <br />
            <em>Fix:</em> Removed the blocking splash screen, built a fast
            landing page on <code>/</code> with real crawlable city and spot
            links, and lazy-loaded the heavy map bundle only when someone opens{" "}
            <code>/explore</code>. Added dynamic page titles, JSON-LD place
            data, <code>robots.txt</code>, and an auto-generated{" "}
            <code>/sitemap.xml</code>.
          </p>

          <p>
            <strong>2. Global scroll locks broke normal pages:</strong> The
            interactive map needs <code>overflow: hidden</code> so dragging the
            map doesn&apos;t scroll the browser window—which accidentally stopped
            the new landing and story pages from scrolling.
            <br />
            <em>Fix:</em> Scoped the viewport lock strictly to{" "}
            <code>body.explorer-route</code> when the map is mounted, keeping{" "}
            <code>/</code> and <code>/colophon</code> free to scroll smoothly.
          </p>

          <p>
            <strong>3. Live database downtime &amp; messy refreshes:</strong>{" "}
            Relying only on a remote database means an outage or missing env key
            breaks the whole site, and refreshing a map usually resets where
            you were looking.
            <br />
            <em>Fix:</em> Built an automatic fallback to a bundled local catalog
            (<code>src/data/outlets.js</code>) whenever Supabase is unreachable,
            and synced the active city, spot, filters, and camera position to
            both URL query params and <code>localStorage</code>.
          </p>

          <p>
            <strong>4. Sorting spots without creepy tracking:</strong> Users
            want to see what is closest right now, even if they deny GPS access.
            <br />
            <em>Fix:</em> Distance calculation (Haversine formula) runs strictly
            in the browser—sorting from the user&apos;s coordinates if allowed,
            or quietly falling back to the city center.
          </p>
        </section>
      </main>
    </div>
  );
}
