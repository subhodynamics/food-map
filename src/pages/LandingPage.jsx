import { useEffect, useMemo } from "react";

import FlowShowcase from "../components/FlowShowcase";
import OnSpotLogo from "../components/OnSpotLogo";
import PageFooter from "../components/PageFooter";
import { outlets as localOutlets } from "../data/outlets";
import { useOutlets } from "../hooks/useOutlets";
import "../styles/pages.css";
import { navigateTo } from "../utils/navigation";
import { applySeoMeta, buildAtlasJsonLd } from "../utils/seo";

function preloadExplorer() {
  import("./ExplorerPage");
}

export default function LandingPage() {
  const { cityCatalog, totalOutlets, allSpots } = useOutlets(null);
  const spotPool = allSpots.length ? allSpots : localOutlets;

  const sortedCities = useMemo(
    () =>
      [...cityCatalog].sort(
        (left, right) =>
          right.count - left.count || left.name.localeCompare(right.name)
      ),
    [cityCatalog]
  );

  const sampleSpot = spotPool[0] || localOutlets[0];
  const totalSpotsCount = totalOutlets || spotPool.length;

  useEffect(() => {
    if (typeof window === "undefined") {
      return undefined;
    }
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => preloadExplorer(), {
        timeout: 1800
      });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(preloadExplorer, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const origin = window.location.origin;
    const cityNames = sortedCities.map(city => city.name).join(", ");
    const description = cityNames
      ? `Find ${totalSpotsCount} local food spots across ${cityNames}. Pick a city, see what to order, and open Google Maps.`
      : "Find local cafes, bakeries, tiffins, and neighborhood kitchens across India.";

    applySeoMeta({
      title: "OnSpot — Spots Locals Quietly Love",
      description,
      canonicalPath: "/",
      jsonLd: buildAtlasJsonLd({
        origin,
        cityCatalog: sortedCities,
        totalOutlets: totalSpotsCount
      })
    });
  }, [sortedCities, totalSpotsCount]);

  return (
    <div className="two-color-page">
      <header className="two-color-header">
        <a
          href="/"
          onClick={event => navigateTo("/", event)}
          className="editorial-brand-link"
          aria-label="OnSpot home"
        >
          <OnSpotLogo />
        </a>

        <a
          href="/nerdly"
          onClick={event => navigateTo("/nerdly", event)}
          className="two-color-nav-link"
        >
          Nerdly
        </a>
      </header>

      <main className="two-color-main">
        <section className="two-color-hero">
          <div className="two-color-hero__left">
            <h1 className="two-color-hero__title">
              Discover the spots locals quietly love.
            </h1>
            <p className="two-color-hero__sub">
              Real neighborhood cafes, bakeries, tiffins, and local kitchens
              across India. Skip fake star ratings—pick a city, see what locals
              order there, and open Google Maps to go eat.
            </p>

            <div className="two-color-actions">
              <a
                href="/explore"
                onClick={event => navigateTo("/explore", event)}
                onMouseEnter={preloadExplorer}
                onFocus={preloadExplorer}
                onTouchStart={preloadExplorer}
                className="two-color-btn two-color-btn--accent"
              >
                <span>Start exploring</span>
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </a>

              <a
                href="/explore?add=1"
                onClick={event => navigateTo("/explore?add=1", event)}
                onMouseEnter={preloadExplorer}
                onFocus={preloadExplorer}
                className="two-color-btn two-color-btn--outline"
              >
                Add a spot
              </a>
            </div>

            {sortedCities.length > 0 && (
              <nav className="two-color-cities" aria-label="Cities">
                {sortedCities.map(city => {
                  const href = `/${encodeURIComponent(city.id)}`;
                  return (
                    <a
                      key={city.id}
                      href={href}
                      onClick={event => navigateTo(href, event)}
                      onMouseEnter={preloadExplorer}
                      onFocus={preloadExplorer}
                      className="two-color-city-pill"
                    >
                      <span>{city.name}</span>
                      <span className="two-color-city-pill__count">
                        {city.count}
                      </span>
                    </a>
                  );
                })}
              </nav>
            )}

            <p className="two-color-trust">
              No paid spots · No star ratings · No sign-up needed
            </p>
          </div>

          <div className="two-color-hero__right">
            <FlowShowcase
              sampleSpot={sampleSpot}
              cityName={sortedCities[0]?.name || "Bengaluru"}
            />
          </div>
        </section>
      </main>

      <PageFooter />
    </div>
  );
}
