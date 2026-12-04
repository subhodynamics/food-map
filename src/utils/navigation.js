import { normalizeCityName } from "./city";

export const KNOWN_CITY_SLUGS = new Set([
  "bengaluru",
  "bangalore",
  "mumbai",
  "bombay",
  "hyderabad",
  "kolkata",
  "calcutta"
]);

export function resolveRoute(pathname = "/", search = "") {
  const cleanPath = (pathname || "/").replace(/\/+$/, "") || "/";
  const params = new URLSearchParams(search);

  if (
    cleanPath === "/nerdly" ||
    cleanPath === "/colophon" ||
    cleanPath === "/about"
  ) {
    return { page: "nerdly", citySlug: null, spotSlug: null };
  }

  if (cleanPath === "/explore") {
    return { page: "explorer", citySlug: null, spotSlug: null };
  }

  if (cleanPath !== "/") {
    const segments = cleanPath.slice(1).split("/").filter(Boolean);
    const first = (segments[0] || "").toLowerCase();
    if (KNOWN_CITY_SLUGS.has(first)) {
      return {
        page: "explorer",
        citySlug: normalizeCityName(first),
        spotSlug: segments[1] ? decodeURIComponent(segments[1]) : null
      };
    }
  }

  // Preserve legacy deep links like `/?city=bengaluru&spot=mara-coffee`
  if (
    params.has("city") ||
    params.has("spot") ||
    params.has("view") ||
    params.has("cat") ||
    params.has("tag") ||
    params.has("add")
  ) {
    return { page: "explorer", citySlug: null, spotSlug: null };
  }

  return { page: "landing", citySlug: null, spotSlug: null };
}

export function navigateTo(url, event) {
  if (
    event &&
    (event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0)
  ) {
    return;
  }

  if (event) {
    event.preventDefault();
  }

  if (typeof window === "undefined") {
    return;
  }

  const nextUrl = new URL(url, window.location.origin);
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  const target = `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`;

  if (current !== target) {
    window.history.pushState(null, "", target);
  }
  window.dispatchEvent(new CustomEvent("onspot:navigate"));
  window.scrollTo({ top: 0, behavior: "auto" });
}
