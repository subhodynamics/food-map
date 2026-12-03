import { useEffect, useMemo, useState } from "react";

import OnSpotLogo from "../components/OnSpotLogo";
import { outlets as localOutlets } from "../data/outlets";
import { useOutlets } from "../hooks/useOutlets";
import "../styles/pages.css";
import { normalizeCityName } from "../utils/city";
import { getGoogleMapsDirectionsUrl } from "../utils/maps";
import { navigateTo } from "../utils/navigation";
import { applySeoMeta, buildAtlasJsonLd } from "../utils/seo";

const FEATURED_CATEGORIES = [
  "Coffee",
  "Breakfast",
  "Bakery",
  "Street Food",
  "South Indian",
  "Biryani",
  "Irani Cafe",
  "Tibetan",
  "Coastal"
];

const PREVIEW_PIN_POSITIONS = [
  { top: "38%", left: "28%" },
  { top: "52%", left: "66%" },
  { top: "68%", left: "34%" },
  { top: "40%", left: "70%" },
  { top: "74%", left: "64%" }
];

function preloadExplorer() {
  import("./ExplorerPage");
}

function selectFeaturedSpots(pool) {
  if (!pool.length) {
    return [];
  }

  const picked = [];
  const seenCities = new Set();
  const seenIds = new Set();

  for (const spot of pool) {
    const cityId = normalizeCityName(spot.city);
    if (!seenCities.has(cityId)) {
      seenCities.add(cityId);
      seenIds.add(spot.id);
      picked.push(spot);
    }
    if (picked.length >= 4) {
      break;
    }
  }

  const seenCategories = new Set(picked.map(item => item.category));
  for (const spot of pool) {
    if (picked.length >= 6) {
      break;
    }
    if (seenIds.has(spot.id)) {
      continue;
    }
    if (!seenCategories.has(spot.category) || picked.length < 6) {
      seenCategories.add(spot.category);
      seenIds.add(spot.id);
      picked.push(spot);
    }
  }

  return picked;
}

export default function LandingPage() {
  const { cityCatalog, totalOutlets, allSpots } = useOutlets(null);
  const spotPool = allSpots.length ? allSpots : localOutlets;
  const featuredSpots = useMemo(() => selectFeaturedSpots(spotPool), [spotPool]);
  const [activeIndex, setActiveIndex] = useState(0);

  const sortedCities = useMemo(
    () =>
      [...cityCatalog].sort(
        (left, right) =>
          right.count - left.count || left.name.localeCompare(right.name)
      ),
    [cityCatalog]
  );

  const neighborhoodsByCity = useMemo(() => {
    const map = {};
    for (const spot of spotPool) {
      const cityId = normalizeCityName(spot.city);
      if (!cityId || !spot.neighborhood) {
        continue;
      }
      if (!map[cityId]) {
        map[cityId] = new Set();
      }
      if (map[cityId].size < 4) {
        map[cityId].add(spot.neighborhood);
      }
    }
    return map;
  }, [spotPool]);

  const previewSpots = featuredSpots.slice(0, 5);
  const activeSpot =
    previewSpots[activeIndex % Math.max(previewSpots.length, 1)] || localOutlets[0];
  const activeSpotCityId = activeSpot ? normalizeCityName(activeSpot.city) : "bengaluru";
  const totalSpotsCount = totalOutlets || spotPool.length;

  useEffect(() => {
    const origin = window.location.origin;
    const cityNames = sortedCities.map(city => city.name).join(", ");
    const description = cityNames
      ? `Find ${totalSpotsCount} local food spots across ${cityNames}. See what to order and open Google Maps to go eat—no fake ratings or paid ads.`
      : "Find local cafes, bakeries, tiffins, and neighborhood kitchens across India. See what to order and open Google Maps to go eat.";

    applySeoMeta({
      title: "OnSpot — Discover the Spots Locals Quietly Love",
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
              href="#places-on-map"
              className="editorial-nav__link editorial-nav__link--hide-sm"
            >
              Places
            </a>
            <a
              href="#why-onspot"
              className="editorial-nav__link editorial-nav__link--hide-sm"
            >
              Why OnSpot
            </a>
            <a href="#cities" className="editorial-nav__link">
              Cities
            </a>
            <a
              href="/nerdly"
              onClick={event => navigateTo("/nerdly", event)}
              className="editorial-nav__link"
            >
              Nerdly
            </a>
          </nav>
        </div>
      </header>

      <main className="editorial-main">
        {/* Balanced Two-Column Hero with Live App Preview */}
        <section className="landing-hero">
          <div className="landing-hero__bg" aria-hidden="true" />

          <div className="landing-hero__copy">
            <h1 className="landing-hero__title">
              Discover the spots locals quietly love.
            </h1>
            <p className="landing-hero__lead">
              Skip the fake star ratings and paid food reels. Pick a city, see
              what locals actually order there, and open Google Maps to go eat.
            </p>

            <div className="landing-hero__actions">
              <a
                href="/explore"
                onClick={event => navigateTo("/explore", event)}
                onMouseEnter={preloadExplorer}
                onFocus={preloadExplorer}
                onTouchStart={preloadExplorer}
                className="landing-primary-btn"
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
                className="landing-secondary-btn"
              >
                Add a spot
              </a>
            </div>

            {sortedCities.length > 0 && (
              <div className="landing-city-strip" aria-label="Jump to city">
                {sortedCities.map(city => (
                  <a
                    key={city.id}
                    href={`/explore?city=${encodeURIComponent(city.id)}`}
                    onClick={event =>
                      navigateTo(`/explore?city=${encodeURIComponent(city.id)}`, event)
                    }
                    className="landing-city-link"
                  >
                    <span className="landing-city-link__pin" aria-hidden="true" />
                    <span>{city.name}</span>
                    <span className="landing-city-link__count">{city.count}</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="landing-hero__visual">
            <div className="app-preview" aria-label="Interactive preview of OnSpot on mobile">
              <div className="app-preview__map">
                <div className="app-preview__roads" aria-hidden="true" />

                <div className="app-preview__search-bar">
                  <svg
                    viewBox="0 0 24 24"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                  <span>
                    Search {activeSpot.neighborhood}, {activeSpot.city}...
                  </span>
                </div>

                {previewSpots.map((spot, idx) => {
                  const pos = PREVIEW_PIN_POSITIONS[idx % PREVIEW_PIN_POSITIONS.length];
                  const isActive = spot.id === activeSpot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      style={{ top: pos.top, left: pos.left }}
                      className={`app-preview__pin ${isActive ? "app-preview__pin--active" : ""}`}
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Preview ${spot.name}`}
                    >
                      <span className="app-preview__pin-dot" />
                      <span className="app-preview__pin-label">{spot.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="app-preview__sheet">
                <div className="app-preview__handle" aria-hidden="true" />
                <div className="app-preview__sheet-head">
                  <span className="app-preview__cat">
                    {activeSpot.category} · {activeSpot.city}
                  </span>
                  <button
                    type="button"
                    className="app-preview__next-btn"
                    onClick={() =>
                      setActiveIndex(prev => (prev + 1) % Math.max(previewSpots.length, 1))
                    }
                  >
                    Next spot
                  </button>
                </div>

                <h2 className="app-preview__title">{activeSpot.name}</h2>
                <p className="app-preview__sub">
                  {activeSpot.neighborhood}
                  {activeSpot.priceRange ? ` · ${activeSpot.priceRange}` : ""}
                </p>

                <div className="app-preview__order">
                  <span>Best order</span>
                  <strong>{activeSpot.bestItem}</strong>
                </div>

                <p className="app-preview__why">{activeSpot.whyUnderrated}</p>

                <div className="app-preview__foot">
                  <a
                    href={`/explore?city=${encodeURIComponent(
                      activeSpotCityId
                    )}&spot=${encodeURIComponent(activeSpot.id)}`}
                    onClick={event =>
                      navigateTo(
                        `/explore?city=${encodeURIComponent(
                          activeSpotCityId
                        )}&spot=${encodeURIComponent(activeSpot.id)}`,
                        event
                      )
                    }
                    className="app-preview__link"
                  >
                    Open on map
                  </a>
                  <a
                    href={getGoogleMapsDirectionsUrl(activeSpot)}
                    target="_blank"
                    rel="noreferrer"
                    className="app-preview__ext"
                  >
                    Directions on Google Maps
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Asymmetric Spotlight + List Showcase */}
        <section id="places-on-map" className="landing-section">
          <div className="landing-section__head">
            <div>
              <h2 className="landing-section__title">Places on the map</h2>
              <p className="landing-section__sub">
                Every place tells you what to order and why locals go back—no
                filler reviews.
              </p>
            </div>
            <a
              href="/explore"
              onClick={event => navigateTo("/explore", event)}
              className="landing-section__action"
            >
              See all {totalSpotsCount} spots
            </a>
          </div>

          <div className="places-showcase">
            {featuredSpots[0] && (
              <a
                href={`/explore?city=${encodeURIComponent(
                  normalizeCityName(featuredSpots[0].city)
                )}&spot=${encodeURIComponent(featuredSpots[0].id)}`}
                onClick={event =>
                  navigateTo(
                    `/explore?city=${encodeURIComponent(
                      normalizeCityName(featuredSpots[0].city)
                    )}&spot=${encodeURIComponent(featuredSpots[0].id)}`,
                    event
                  )
                }
                className="places-spotlight"
              >
                <div className="places-spotlight__top">
                  <span className="places-spotlight__badge">
                    {featuredSpots[0].category} · {featuredSpots[0].city}
                  </span>
                  <span className="places-spotlight__price">
                    {featuredSpots[0].priceRange || "₹₹"}
                  </span>
                </div>

                <div>
                  <h3 className="places-spotlight__name">{featuredSpots[0].name}</h3>
                  <p className="places-spotlight__area">
                    {featuredSpots[0].neighborhood}
                    {featuredSpots[0].curatedBy
                      ? ` · Added by ${featuredSpots[0].curatedBy}`
                      : ""}
                  </p>
                </div>

                <p className="places-spotlight__story">
                  {featuredSpots[0].whyUnderrated}
                </p>

                <div className="places-spotlight__order">
                  <span>Best order</span>
                  <strong>{featuredSpots[0].bestItem}</strong>
                </div>

                <div className="places-spotlight__meta">
                  <span>{featuredSpots[0].knownFor}</span>
                  <span className="places-spotlight__cta">View on map →</span>
                </div>
              </a>
            )}

            <div className="places-list">
              {featuredSpots.slice(1, 6).map(spot => {
                const cityId = normalizeCityName(spot.city);
                const spotUrl = `/explore?city=${encodeURIComponent(
                  cityId
                )}&spot=${encodeURIComponent(spot.id)}`;

                return (
                  <a
                    key={spot.id}
                    href={spotUrl}
                    onClick={event => navigateTo(spotUrl, event)}
                    className="places-list__row"
                  >
                    <div className="places-list__main">
                      <span className="places-list__pin" aria-hidden="true" />
                      <div>
                        <span className="places-list__name">{spot.name}</span>
                        <span className="places-list__meta">
                          {spot.neighborhood}, {spot.city} · Best order:{" "}
                          <strong>{spot.bestItem}</strong>
                        </span>
                      </div>
                    </div>
                    <span className="places-list__cat">{spot.category}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* Simple Comparison */}
        <section id="why-onspot" className="landing-section">
          <h2 className="landing-section__title">No ads. No fake ratings.</h2>
          <p className="landing-section__sub">
            Most food apps push whoever paid the most or got the loudest hype.
            OnSpot only lists places real locals recommend.
          </p>

          <div className="ethos-grid">
            <div className="ethos-column ethos-column--in">
              <h3 className="ethos-column__title">What you get</h3>
              <ul className="ethos-list">
                <li>
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="ethos-icon ethos-icon--in"
                    aria-hidden="true"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  <span>
                    <strong>What to order:</strong> Every place names the dish,
                    coffee, or snack people actually go there for.
                  </span>
                </li>
                <li>
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="ethos-icon ethos-icon--in"
                    aria-hidden="true"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  <span>
                    <strong>Real local notes:</strong> Picked from honest city
                    recommendations and personal visits—not PR agencies.
                  </span>
                </li>
                <li>
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="ethos-icon ethos-icon--in"
                    aria-hidden="true"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  <span>
                    <strong>Easy directions:</strong> Check which part of town
                    a spot is in, then tap once to open Google Maps.
                  </span>
                </li>
              </ul>
            </div>

            <div className="ethos-column">
              <h3 className="ethos-column__title">What we skip</h3>
              <ul className="ethos-list">
                <li>
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="ethos-icon ethos-icon--out"
                    aria-hidden="true"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                  <span>
                    <strong>No paid spots:</strong> Restaurants cannot pay to
                    get listed or show up higher.
                  </span>
                </li>
                <li>
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="ethos-icon ethos-icon--out"
                    aria-hidden="true"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                  <span>
                    <strong>No star ratings:</strong> No 4.1 vs 4.3 guessing
                    games or copied reviews.
                  </span>
                </li>
                <li>
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="ethos-icon ethos-icon--out"
                    aria-hidden="true"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                  <span>
                    <strong>No login needed:</strong> Browse cities, tap
                    Surprise Me, or suggest a place without making an account.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          <div className="contribute-banner">
            <div>
              <h3 className="contribute-banner__title">
                Know a great local spot?
              </h3>
              <p className="contribute-banner__copy">
                Add it to the map with what to order and why it is worth
                visiting. No sign-up needed.
              </p>
            </div>
            <a
              href="/explore?add=1"
              onClick={event => navigateTo("/explore?add=1", event)}
              className="landing-secondary-btn"
            >
              + Add a spot
            </a>
          </div>
        </section>

        {/* Cities & Cravings */}
        <section id="cities" className="landing-section landing-section--last">
          <h2 className="landing-section__title">Browse by city or craving</h2>
          <p className="landing-section__sub">
            Open a city to see spots nearest to you, or pick what you feel like
            eating.
          </p>

          <div className="directory-grid">
            {sortedCities.map(city => {
              const areas = Array.from(neighborhoodsByCity[city.id] || []);
              const cityHref = `/explore?city=${encodeURIComponent(city.id)}`;
              return (
                <a
                  key={city.id}
                  href={cityHref}
                  onClick={event => navigateTo(cityHref, event)}
                  className="directory-city-card"
                >
                  <div className="directory-city-card__top">
                    <div>
                      <div className="directory-city-card__name">{city.name}</div>
                      <div className="directory-city-card__count">
                        {city.count} {city.count === 1 ? "spot" : "spots"}
                      </div>
                    </div>
                    <span className="directory-city-card__pin" aria-hidden="true" />
                  </div>
                  {areas.length > 0 && (
                    <div className="directory-city-card__areas">
                      {areas.join(" · ")}
                    </div>
                  )}
                </a>
              );
            })}
          </div>

          <div className="category-index" aria-label="Browse by food type">
            {FEATURED_CATEGORIES.map(category => {
              const defaultCity = sortedCities[0]?.id || "bengaluru";
              const href = `/explore?city=${encodeURIComponent(
                defaultCity
              )}&cat=${encodeURIComponent(category)}&view=list`;
              return (
                <a
                  key={category}
                  href={href}
                  onClick={event => navigateTo(href, event)}
                  className="category-index__link"
                >
                  {category}
                </a>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="editorial-footer">
        <span>OnSpot — Discover the spots locals quietly love.</span>
        <div className="editorial-footer__links">
          <a href="/explore" onClick={event => navigateTo("/explore", event)}>
            Explore map
          </a>
          <a
            href="/explore?add=1"
            onClick={event => navigateTo("/explore?add=1", event)}
          >
            Add a spot
          </a>
          <a href="/nerdly" onClick={event => navigateTo("/nerdly", event)}>
            Nerdly
          </a>
        </div>
      </footer>
    </div>
  );
}
