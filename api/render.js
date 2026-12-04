import fs from "node:fs";
import path from "node:path";

import { outlets as localOutlets } from "../src/data/outlets.js";
import { normalizeCityName } from "../src/utils/city.js";
import { mapRowToOutlet } from "../src/utils/outletsMapper.js";

const KNOWN_CITY_ALIASES = new Set([
  "bengaluru",
  "bangalore",
  "mumbai",
  "bombay",
  "hyderabad",
  "kolkata",
  "calcutta"
]);

function htmlEscape(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function loadDistIndexHtml() {
  try {
    const distPath = path.join(process.cwd(), "dist", "index.html");
    return fs.readFileSync(distPath, "utf8");
  } catch {
    return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="" />
    <meta name="robots" content="index, follow" />
    <meta property="og:site_name" content="OnSpot" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="OnSpot" />
    <meta property="og:description" content="" />
    <meta property="og:image" content="/og-image.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="OnSpot" />
    <meta name="twitter:description" content="" />
    <meta name="twitter:image" content="/og-image.png" />
    <title>OnSpot</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;
  }
}

async function fetchSpotsFromSupabase() {
  const supabaseUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL)?.trim();
  const supabaseKey = (
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY
  )?.trim();

  if (!supabaseUrl || !supabaseKey) {
    return localOutlets;
  }

  try {
    const endpoint = `${supabaseUrl.replace(/\/$/, "")}/rest/v1/outlets?select=*&status=eq.approved`;
    const response = await fetch(endpoint, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`
      },
      signal: AbortSignal.timeout(3000)
    });

    if (!response.ok) {
      return localOutlets;
    }

    const rows = await response.json();
    return Array.isArray(rows) && rows.length > 0 ? rows.map(mapRowToOutlet) : localOutlets;
  } catch {
    return localOutlets;
  }
}

function mapCategoryToSchemaType(category) {
  const normalized = (category || "").toLowerCase();
  if (normalized.includes("coffee")) {
    return "CafeOrCoffeeShop";
  }
  if (normalized.includes("bakery") || normalized.includes("dessert")) {
    return "Bakery";
  }
  return "Restaurant";
}

function replaceTag(html, regex, replacement) {
  if (regex.test(html)) {
    return html.replace(regex, replacement);
  }
  return html.replace("</head>", `    ${replacement}\n  </head>`);
}

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.status(405).end();
    return;
  }

  const host = req.headers["x-forwarded-host"] || req.headers.host || "localhost:5173";
  const protocol = req.headers["x-forwarded-proto"] || (host.includes("localhost") ? "http" : "https");
  const origin = `${protocol}://${host}`;

  const rawUrl =
    req.headers["x-vercel-original-url"] ||
    req.headers["x-forwarded-uri"] ||
    req.url ||
    "/";
  const parsedUrl = new URL(rawUrl, origin);
  const cleanPath = parsedUrl.pathname.replace(/\/+$/, "") || "/";
  const params = parsedUrl.searchParams;

  const spots = await fetchSpotsFromSupabase();
  const cityCounts = new Map();
  for (const spot of spots) {
    const slug = normalizeCityName(spot.city);
    if (!slug) continue;
    const prev = cityCounts.get(slug) || { id: slug, name: spot.city, count: 0 };
    prev.count += 1;
    cityCounts.set(slug, prev);
  }

  let routeCity = null;
  let routeSpotId = null;

  if (cleanPath !== "/" && cleanPath !== "/explore" && cleanPath !== "/nerdly" && cleanPath !== "/colophon" && cleanPath !== "/about") {
    const segments = cleanPath.slice(1).split("/").filter(Boolean);
    const first = (segments[0] || "").toLowerCase();
    if (KNOWN_CITY_ALIASES.has(first) || cityCounts.has(normalizeCityName(first))) {
      routeCity = normalizeCityName(first);
      routeSpotId = segments[1] ? decodeURIComponent(segments[1]) : null;
    }
  }

  if (params.has("city") && params.get("city") !== "all") {
    routeCity = normalizeCityName(params.get("city"));
  }
  if (params.has("spot")) {
    routeSpotId = params.get("spot");
  }

  const matchedSpot = routeSpotId
    ? spots.find(
        s =>
          s.id === routeSpotId &&
          (!routeCity || normalizeCityName(s.city) === routeCity)
      ) || spots.find(s => s.id === routeSpotId)
    : null;

  const matchedCity = routeCity ? cityCounts.get(routeCity) : null;
  const isFiltered = params.has("cat") || params.has("tag");

  let title = "OnSpot — Discover the Spots Locals Quietly Love";
  let description =
    "Real neighborhood cafes, bakeries, tiffins, and local kitchens across India. Skip fake star ratings—pick a city, see what locals order there, and open Google Maps to go eat.";
  let canonicalUrl = `${origin}/`;
  let ogType = "website";
  let robots = isFiltered ? "noindex, follow" : "index, follow";
  let jsonLd = null;
  let rootFallbackHtml = "";

  if (cleanPath === "/nerdly" || cleanPath === "/colophon" || cleanPath === "/about") {
    title = "Nerdly — How OnSpot Is Built";
    description =
      "Technical breakdown of OnSpot: React + Vite code splitting, direct Supabase PostgREST client, MapLibre GL + Photon geocoding, and P99 latency fixes.";
    canonicalUrl = `${origin}/nerdly`;
    jsonLd = {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: title,
      url: canonicalUrl,
      description
    };
    rootFallbackHtml = `<main><h1>How OnSpot is built</h1><p>${htmlEscape(description)}</p></main>`;
  } else if (matchedSpot) {
    const spotCitySlug = normalizeCityName(matchedSpot.city);
    title = `${matchedSpot.name}, ${matchedSpot.neighborhood} (${matchedSpot.city}) — Best Order: ${matchedSpot.bestItem} | OnSpot`;
    description = `Order: ${matchedSpot.bestItem}. ${matchedSpot.knownFor}. ${matchedSpot.whyUnderrated}`;
    canonicalUrl = `${origin}/${encodeURIComponent(spotCitySlug)}/${encodeURIComponent(matchedSpot.id)}`;
    ogType = "restaurant";
    jsonLd = {
      "@context": "https://schema.org",
      "@type": mapCategoryToSchemaType(matchedSpot.category),
      name: matchedSpot.name,
      url: canonicalUrl,
      servesCuisine: matchedSpot.category,
      priceRange: matchedSpot.priceRange || undefined,
      description,
      address: {
        "@type": "PostalAddress",
        addressLocality: matchedSpot.neighborhood,
        addressRegion: matchedSpot.city,
        addressCountry: "IN"
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: matchedSpot.lat,
        longitude: matchedSpot.lng
      }
    };
    rootFallbackHtml = `<main><h1>${htmlEscape(matchedSpot.name)}</h1><p>${htmlEscape(matchedSpot.neighborhood)}, ${htmlEscape(matchedSpot.city)}</p><p><strong>Best thing to order:</strong> ${htmlEscape(matchedSpot.bestItem)}</p><p>${htmlEscape(matchedSpot.whyUnderrated)}</p><a href="${origin}/${htmlEscape(spotCitySlug)}">More spots in ${htmlEscape(matchedSpot.city)}</a></main>`;
  } else if (matchedCity) {
    const citySpots = spots.filter(s => normalizeCityName(s.city) === matchedCity.id);
    title = `Hidden Food Spots in ${matchedCity.name} — What to Order | OnSpot`;
    description = `${matchedCity.count} curated neighborhood cafes, bakeries, tiffins, and local kitchens in ${matchedCity.name}—with what to order and direct Google Maps links.`;
    canonicalUrl = `${origin}/${encodeURIComponent(matchedCity.id)}`;
    jsonLd = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: title,
      url: canonicalUrl,
      description
    };
    const spotLinks = citySpots
      .slice(0, 40)
      .map(
        s =>
          `<li><a href="/${htmlEscape(matchedCity.id)}/${htmlEscape(s.id)}">${htmlEscape(s.name)} (${htmlEscape(s.neighborhood)}) — Order: ${htmlEscape(s.bestItem)}</a></li>`
      )
      .join("");
    rootFallbackHtml = `<main><h1>Hidden Food Spots in ${htmlEscape(matchedCity.name)}</h1><p>${htmlEscape(description)}</p><ul>${spotLinks}</ul></main>`;
  } else if (cleanPath === "/explore") {
    title = "Explore the Map — OnSpot";
    description =
      "Browse curated neighborhood food spots across Bengaluru, Mumbai, Hyderabad, and Kolkata on OnSpot.";
    canonicalUrl = `${origin}/explore`;
    rootFallbackHtml = `<main><h1>Explore curated Indian food spots</h1><p>${htmlEscape(description)}</p></main>`;
  } else {
    const cityList = Array.from(cityCounts.values());
    jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebSite",
          name: "OnSpot",
          url: `${origin}/`,
          description
        },
        {
          "@type": "ItemList",
          name: "Curated Indian Food Cities on OnSpot",
          numberOfItems: spots.length,
          itemListElement: cityList.map((city, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: `${city.name} (${city.count} curated spots)`,
            url: `${origin}/${encodeURIComponent(city.id)}`
          }))
        }
      ]
    };
    const cityLinks = cityList
      .map(
        c =>
          `<li><a href="/${htmlEscape(c.id)}">${htmlEscape(c.name)} (${c.count} spots)</a></li>`
      )
      .join("");
    rootFallbackHtml = `<main><h1>Discover the spots locals quietly love.</h1><p>${htmlEscape(description)}</p><ul>${cityLinks}</ul></main>`;
  }

  const ogImageUrl = `${origin}/og-image.png`;
  let html = loadDistIndexHtml();

  html = replaceTag(
    html,
    /<title>[\s\S]*?<\/title>/i,
    `<title>${htmlEscape(title)}</title>`
  );
  html = replaceTag(
    html,
    /<meta\s+name="description"[^>]*>/i,
    `<meta name="description" content="${htmlEscape(description)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+name="robots"[^>]*>/i,
    `<meta name="robots" content="${htmlEscape(robots)}" />`
  );
  html = replaceTag(
    html,
    /<link\s+rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${htmlEscape(canonicalUrl)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:type"[^>]*>/i,
    `<meta property="og:type" content="${htmlEscape(ogType)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:title"[^>]*>/i,
    `<meta property="og:title" content="${htmlEscape(title)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:description"[^>]*>/i,
    `<meta property="og:description" content="${htmlEscape(description)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:url"[^>]*>/i,
    `<meta property="og:url" content="${htmlEscape(canonicalUrl)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+property="og:image"[^>]*>/i,
    `<meta property="og:image" content="${htmlEscape(ogImageUrl)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+name="twitter:title"[^>]*>/i,
    `<meta name="twitter:title" content="${htmlEscape(title)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+name="twitter:description"[^>]*>/i,
    `<meta name="twitter:description" content="${htmlEscape(description)}" />`
  );
  html = replaceTag(
    html,
    /<meta\s+name="twitter:image"[^>]*>/i,
    `<meta name="twitter:image" content="${htmlEscape(ogImageUrl)}" />`
  );

  if (jsonLd) {
    html = html.replace(
      "</head>",
      `    <script id="onspot-jsonld" type="application/ld+json">${safeJsonLd(jsonLd)}</script>\n  </head>`
    );
  }

  if (rootFallbackHtml) {
    html = html.replace(
      /<div\s+id="root"><\/div>/i,
      `<div id="root">${rootFallbackHtml}</div>`
    );
  }

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=3600");

  if (req.method === "HEAD") {
    res.status(200).end();
    return;
  }

  res.status(200).send(html);
}
