import { outlets as localOutlets } from "../src/data/outlets.js";
import { normalizeCityName } from "../src/utils/city.js";

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function loadApprovedSpots() {
  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const supabaseKey =
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return localOutlets;
  }

  try {
    const endpoint = `${supabaseUrl.replace(/\/$/, "")}/rest/v1/outlets?select=id,city,updated_at,created_at&status=eq.approved&order=city.asc,name.asc`;
    const response = await fetch(endpoint, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`
      },
      signal: AbortSignal.timeout(5000)
    });

    if (!response.ok) {
      return localOutlets;
    }

    const rows = await response.json();
    return Array.isArray(rows) && rows.length > 0 ? rows : localOutlets;
  } catch {
    return localOutlets;
  }
}

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    res.status(405).end();
    return;
  }

  const host = req.headers["x-forwarded-host"] || req.headers.host || "localhost:5173";
  const protocol = req.headers["x-forwarded-proto"] || (host.includes("localhost") ? "http" : "https");
  const baseUrl = `${protocol}://${host}`;

  const spots = await loadApprovedSpots();
  const citySet = new Set();
  for (const spot of spots) {
    const cityId = normalizeCityName(spot.city);
    if (cityId) {
      citySet.add(cityId);
    }
  }

  const urls = [
    { loc: `${baseUrl}/`, priority: "1.0", changefreq: "weekly" },
    { loc: `${baseUrl}/explore`, priority: "0.9", changefreq: "daily" },
    { loc: `${baseUrl}/colophon`, priority: "0.4", changefreq: "monthly" }
  ];

  for (const cityId of Array.from(citySet).sort()) {
    urls.push({
      loc: `${baseUrl}/explore?city=${encodeURIComponent(cityId)}`,
      priority: "0.85",
      changefreq: "weekly"
    });
  }

  for (const spot of spots) {
    const cityId = normalizeCityName(spot.city);
    if (!spot.id || !cityId) {
      continue;
    }
    const lastmodSource = spot.updated_at || spot.created_at;
    const lastmod = lastmodSource ? new Date(lastmodSource).toISOString().split("T")[0] : null;
    urls.push({
      loc: `${baseUrl}/explore?city=${encodeURIComponent(cityId)}&spot=${encodeURIComponent(spot.id)}`,
      priority: "0.75",
      changefreq: "monthly",
      lastmod
    });
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(entry => {
    const lastmodTag = entry.lastmod ? `\n    <lastmod>${xmlEscape(entry.lastmod)}</lastmod>` : "";
    return `  <url>
    <loc>${xmlEscape(entry.loc)}</loc>${lastmodTag}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`;
  })
  .join("\n")}
</urlset>`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");

  if (req.method === "HEAD") {
    res.status(200).end();
    return;
  }

  res.status(200).send(body);
}
