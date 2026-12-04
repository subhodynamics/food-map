const JSONLD_SCRIPT_ID = "onspot-jsonld";

function upsertMeta(selector, attributes) {
  if (typeof document === "undefined") {
    return;
  }
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    for (const [key, val] of Object.entries(attributes)) {
      if (key !== "content") {
        el.setAttribute(key, val);
      }
    }
    document.head.appendChild(el);
  }
  if (attributes.content !== undefined) {
    el.setAttribute("content", attributes.content);
  }
}

function upsertCanonical(href) {
  if (typeof document === "undefined") {
    return;
  }
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

function upsertJsonLd(data) {
  if (typeof document === "undefined") {
    return;
  }
  let script = document.getElementById(JSONLD_SCRIPT_ID);
  if (!data) {
    if (script) {
      script.remove();
    }
    return;
  }
  if (!script) {
    script = document.createElement("script");
    script.id = JSONLD_SCRIPT_ID;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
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

export function buildSpotJsonLd(outlet, canonicalUrl) {
  if (!outlet) {
    return null;
  }
  return {
    "@context": "https://schema.org",
    "@type": mapCategoryToSchemaType(outlet.category),
    name: outlet.name,
    url: canonicalUrl,
    servesCuisine: outlet.category,
    priceRange: outlet.priceRange || undefined,
    description: `${outlet.knownFor}. Best order: ${outlet.bestItem}. ${outlet.whyUnderrated}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: outlet.neighborhood,
      addressRegion: outlet.city,
      addressCountry: "IN"
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: outlet.lat,
      longitude: outlet.lng
    }
  };
}

export function buildAtlasJsonLd({ origin, cityCatalog, totalOutlets }) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "OnSpot",
        url: `${origin}/`,
        description:
          "Curated food discovery atlas for hidden neighborhood cafes, bakeries, tiffins, and local kitchens across India."
      },
      {
        "@type": "ItemList",
        name: "Curated Indian Food Cities on OnSpot",
        numberOfItems: totalOutlets || cityCatalog.length,
        itemListElement: cityCatalog.map((city, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: `${city.name} (${city.count} curated spots)`,
          url: `${origin}/${encodeURIComponent(city.id)}`
        }))
      }
    ]
  };
}

export function applySeoMeta({
  title,
  description,
  canonicalPath = "/",
  type = "website",
  robots = "index, follow",
  jsonLd = null
}) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const origin = window.location.origin;
  const canonicalUrl = `${origin}${canonicalPath}`;
  const ogImageUrl = `${origin}/og-image.png`;

  if (title) {
    document.title = title;
  }

  if (description) {
    upsertMeta('meta[name="description"]', { name: "description", content: description });
    upsertMeta('meta[property="og:description"]', {
      property: "og:description",
      content: description
    });
    upsertMeta('meta[name="twitter:description"]', {
      name: "twitter:description",
      content: description
    });
  }

  upsertMeta('meta[name="robots"]', { name: "robots", content: robots });
  upsertMeta('meta[property="og:type"]', { property: "og:type", content: type });
  upsertMeta('meta[property="og:title"]', { property: "og:title", content: title });
  upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonicalUrl });
  upsertMeta('meta[property="og:image"]', { property: "og:image", content: ogImageUrl });
  upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: title });
  upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: ogImageUrl });
  upsertCanonical(canonicalUrl);
  upsertJsonLd(jsonLd);
}
