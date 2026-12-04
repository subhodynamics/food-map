import { useCallback, useEffect, useRef, useState } from "react";

import {
  CATEGORY_ALL_LABEL,
  DEFAULT_VIEWPORT
} from "../constants/explorer";
import { outlets as localOutlets } from "../data/outlets";
import { buildCityCatalog, normalizeCityName } from "../utils/city";
import { KNOWN_CITY_SLUGS } from "../utils/navigation";

const STORAGE_KEY = "onspot:explorer-state:v1";

const INITIAL_LOCAL_CITY = (() => {
  const { cityCatalog } = buildCityCatalog(localOutlets);
  return (
    cityCatalog.find(city => city.id === "bengaluru") ||
    cityCatalog[0] ||
    null
  );
})();

function isValidViewport(value) {
  return (
    value &&
    Array.isArray(value.center) &&
    value.center.length === 2 &&
    Number.isFinite(Number(value.center[0])) &&
    Number.isFinite(Number(value.center[1])) &&
    Number.isFinite(Number(value.zoom))
  );
}

function readStoredState() {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function readUrlState(initialCitySlug = null, initialSpotSlug = null) {
  if (typeof window === "undefined") {
    return null;
  }
  const params = new URLSearchParams(window.location.search);
  const hasQueryState =
    params.has("city") ||
    params.has("spot") ||
    params.has("view") ||
    params.has("cat") ||
    params.has("tag");

  if (!hasQueryState && !initialCitySlug && !initialSpotSlug) {
    return null;
  }

  const rawCity = params.get("city");
  const spotParam = params.get("spot") || initialSpotSlug;
  const viewParam = params.get("view");
  const catParam = params.get("cat");
  const tagParam = params.get("tag");

  const activeCity =
    rawCity === "all"
      ? null
      : rawCity
        ? normalizeCityName(rawCity)
        : initialCitySlug || null;

  return {
    activeCity,
    activeOutletId: spotParam || null,
    hasDismissedSpot: spotParam ? false : viewParam === "list" || activeCity === null,
    activeCategory: catParam || CATEGORY_ALL_LABEL,
    activeTag: tagParam || null,
    searchedArea: null,
    viewport: null
  };
}

function getInitialExplorerState(initialCitySlug = null, initialSpotSlug = null) {
  const urlState = readUrlState(initialCitySlug, initialSpotSlug);
  const storedState = readStoredState();

  if (urlState) {
    const matchesStored =
      storedState &&
      storedState.activeCity === urlState.activeCity &&
      (storedState.activeOutletId || null) === (urlState.activeOutletId || null);

    return {
      ...urlState,
      searchedArea: matchesStored ? storedState.searchedArea || null : null,
      customViewport:
        matchesStored && isValidViewport(storedState.viewport)
          ? storedState.viewport
          : null
    };
  }

  if (storedState) {
    return {
      activeCity:
        typeof storedState.activeCity === "string"
          ? normalizeCityName(storedState.activeCity)
          : null,
      activeOutletId:
        typeof storedState.activeOutletId === "string"
          ? storedState.activeOutletId
          : null,
      hasDismissedSpot: Boolean(storedState.hasDismissedSpot),
      activeCategory:
        typeof storedState.activeCategory === "string" && storedState.activeCategory
          ? storedState.activeCategory
          : CATEGORY_ALL_LABEL,
      activeTag:
        typeof storedState.activeTag === "string" && storedState.activeTag
          ? storedState.activeTag
          : null,
      searchedArea: storedState.searchedArea || null,
      customViewport: isValidViewport(storedState.viewport)
        ? storedState.viewport
        : null
    };
  }

  return {
    activeCity: INITIAL_LOCAL_CITY?.id || null,
    activeOutletId: null,
    hasDismissedSpot: false,
    activeCategory: CATEGORY_ALL_LABEL,
    activeTag: null,
    searchedArea: null,
    customViewport: INITIAL_LOCAL_CITY
      ? { center: INITIAL_LOCAL_CITY.center, zoom: 12.6 }
      : DEFAULT_VIEWPORT
  };
}

function syncUrlQuery({
  activeCity,
  activeOutletId,
  activeCategory,
  activeTag
}) {
  if (typeof window === "undefined") {
    return;
  }

  const params = new URLSearchParams();

  if (activeCategory && activeCategory !== CATEGORY_ALL_LABEL) {
    params.set("cat", activeCategory);
  }

  if (activeTag) {
    params.set("tag", activeTag);
  }

  let basePath = "/explore";
  if (activeCity && KNOWN_CITY_SLUGS.has(activeCity)) {
    basePath = activeOutletId
      ? `/${encodeURIComponent(activeCity)}/${encodeURIComponent(activeOutletId)}`
      : `/${encodeURIComponent(activeCity)}`;
  } else if (activeCity) {
    params.set("city", activeCity);
    if (activeOutletId) {
      params.set("spot", activeOutletId);
    }
  }

  const query = params.toString();
  const nextUrl = `${basePath}${query ? `?${query}` : ""}${window.location.hash}`;
  window.history.replaceState(null, "", nextUrl);
}

/**
 * Persists the user's current city, selected spot, filters, and map camera
 * in clean URL paths + query parameters and localStorage so refreshes stay in place.
 */
export function usePersistedExplorerState(
  initialCitySlug = null,
  initialSpotSlug = null
) {
  const [initial] = useState(() =>
    getInitialExplorerState(initialCitySlug, initialSpotSlug)
  );

  const [activeOutletId, setActiveOutletId] = useState(initial.activeOutletId);
  const [hasDismissedSpot, setHasDismissedSpot] = useState(
    initial.hasDismissedSpot
  );
  const [activeCity, setActiveCity] = useState(initial.activeCity);
  const [activeCategory, setActiveCategory] = useState(initial.activeCategory);
  const [activeTag, setActiveTag] = useState(initial.activeTag);
  const [searchedArea, setSearchedArea] = useState(initial.searchedArea);
  const [customViewport, setCustomViewport] = useState(initial.customViewport);

  const cameraRef = useRef(initial.customViewport);
  const cameraDebounceRef = useRef(null);

  const persistSnapshot = useCallback(
    snapshot => {
      if (typeof window === "undefined") {
        return;
      }
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        // Ignore storage quota or privacy-mode errors.
      }
      syncUrlQuery(snapshot);
    },
    []
  );

  useEffect(() => {
    if (customViewport) {
      cameraRef.current = customViewport;
    }
    persistSnapshot({
      activeCity,
      activeOutletId,
      hasDismissedSpot,
      activeCategory,
      activeTag,
      searchedArea,
      viewport: cameraRef.current
    });
  }, [
    activeCity,
    activeOutletId,
    hasDismissedSpot,
    activeCategory,
    activeTag,
    searchedArea,
    customViewport,
    persistSnapshot
  ]);

  useEffect(() => {
    return () => {
      if (cameraDebounceRef.current) {
        window.clearTimeout(cameraDebounceRef.current);
      }
    };
  }, []);

  const handleCameraChange = useCallback(
    nextCamera => {
      if (!isValidViewport(nextCamera)) {
        return;
      }
      cameraRef.current = nextCamera;
      if (cameraDebounceRef.current) {
        window.clearTimeout(cameraDebounceRef.current);
      }
      cameraDebounceRef.current = window.setTimeout(() => {
        persistSnapshot({
          activeCity,
          activeOutletId,
          hasDismissedSpot,
          activeCategory,
          activeTag,
          searchedArea,
          viewport: nextCamera
        });
      }, 350);
    },
    [
      activeCity,
      activeOutletId,
      hasDismissedSpot,
      activeCategory,
      activeTag,
      searchedArea,
      persistSnapshot
    ]
  );

  return {
    activeOutletId,
    setActiveOutletId,
    hasDismissedSpot,
    setHasDismissedSpot,
    activeCity,
    setActiveCity,
    activeCategory,
    setActiveCategory,
    activeTag,
    setActiveTag,
    searchedArea,
    setSearchedArea,
    customViewport,
    setCustomViewport,
    handleCameraChange
  };
}
