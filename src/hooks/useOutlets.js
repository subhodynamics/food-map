import { useEffect, useState } from "react";

import { outlets as localOutlets } from "../data/outlets";
import { isSupabaseConfigured } from "../lib/supabase";
import {
  fetchCitySummaries,
  fetchOutletsByCity
} from "../services/outletsService";
import { buildCityCatalog, normalizeCityName } from "../utils/city";

const SUMMARY_CACHE_KEY = "onspot:summary-cache:v1";
const SUMMARY_CACHE_TTL_MS = 5 * 60 * 1000;
const initialLocalCatalog = buildCityCatalog(localOutlets);

function getInitialSummarySnapshot() {
  if (typeof window !== "undefined" && isSupabaseConfigured) {
    try {
      const raw = window.localStorage.getItem(SUMMARY_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed &&
          Array.isArray(parsed.cityCatalog) &&
          parsed.cityCatalog.length > 0 &&
          Array.isArray(parsed.allSpots)
        ) {
          const isFresh =
            typeof parsed.fetchedAt === "number" &&
            Date.now() - parsed.fetchedAt < SUMMARY_CACHE_TTL_MS;
          return {
            cityCatalog: parsed.cityCatalog,
            totalOutlets: Number(parsed.totalOutlets) || parsed.allSpots.length,
            allSpots: parsed.allSpots,
            isFresh
          };
        }
      }
    } catch {
      // Ignore invalid or unavailable storage.
    }
  }

  return {
    cityCatalog: initialLocalCatalog.cityCatalog,
    totalOutlets: localOutlets.length,
    allSpots: localOutlets,
    isFresh: false
  };
}

function saveSummarySnapshot(snapshot) {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(SUMMARY_CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors.
  }
}

function getLocalFallbackForCity(citySlug) {
  return localOutlets.filter(
    outlet => normalizeCityName(outlet.city) === citySlug
  );
}

export function useOutlets(activeCity) {
  const [initial] = useState(getInitialSummarySnapshot);
  const [cityCatalog, setCityCatalog] = useState(initial.cityCatalog);
  const [totalOutlets, setTotalOutlets] = useState(initial.totalOutlets);
  const [allSpots, setAllSpots] = useState(initial.allSpots);
  const [cityCache, setCityCache] = useState({});
  const [loadingCity, setLoadingCity] = useState(null);
  const [dataError, setDataError] = useState("");

  useEffect(() => {
    if (initial.isFresh) {
      return undefined;
    }

    let isCancelled = false;

    async function loadSummary() {
      try {
        const result = await fetchCitySummaries();
        if (!isCancelled && result.cityCatalog?.length) {
          setCityCatalog(result.cityCatalog);
          setTotalOutlets(result.totalOutlets);
          setAllSpots(result.allSpots || []);
          if (result.source === "supabase") {
            setDataError("");
            saveSummarySnapshot({
              cityCatalog: result.cityCatalog,
              totalOutlets: result.totalOutlets,
              allSpots: result.allSpots || [],
              fetchedAt: Date.now()
            });
          } else if (result.warning) {
            setDataError("Live database unreachable; showing curated offline list.");
          }
        }
      } catch (err) {
        if (!isCancelled) {
          setDataError(err.message || "Unable to load curated cities.");
        }
      }
    }

    loadSummary();

    return () => {
      isCancelled = true;
    };
  }, [initial.isFresh]);

  useEffect(() => {
    if (!activeCity || cityCache[activeCity]) {
      return undefined;
    }

    let isCancelled = false;

    async function loadCity() {
      setLoadingCity(activeCity);

      try {
        const spots = await fetchOutletsByCity(activeCity);
        if (!isCancelled) {
          setCityCache(prev => ({
            ...prev,
            [activeCity]: spots
          }));
        }
      } catch (err) {
        if (!isCancelled) {
          setDataError(err.message || "Unable to load spots for this city.");
        }
      } finally {
        if (!isCancelled) {
          setLoadingCity(current => (current === activeCity ? null : current));
        }
      }
    }

    loadCity();

    return () => {
      isCancelled = true;
    };
  }, [activeCity, cityCache]);

  const cityOutlets = activeCity
    ? cityCache[activeCity] || getLocalFallbackForCity(activeCity)
    : [];
  const isLoadingCity = Boolean(
    activeCity && loadingCity === activeCity && !cityCache[activeCity] && !cityOutlets.length
  );

  return {
    cityCatalog,
    totalOutlets,
    allSpots,
    cityOutlets,
    isLoadingCity,
    dataError,
    isLiveBackend: isSupabaseConfigured
  };
}
