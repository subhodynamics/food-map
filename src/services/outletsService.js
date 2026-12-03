import { outlets as localOutlets } from "../data/outlets";
import { isSupabaseConfigured, supabaseRest } from "../lib/supabase";
import { buildCityCatalog, normalizeCityName } from "../utils/city";
import {
  mapRowToOutlet,
  mapSubmissionToRow,
  validateOutletSubmission
} from "../utils/outletsMapper";

function getLocalCityOutlets(citySlug) {
  return localOutlets.filter(
    outlet => normalizeCityName(outlet.city) === citySlug
  );
}

export async function fetchCitySummaries() {
  if (!isSupabaseConfigured) {
    const { cityCatalog } = buildCityCatalog(localOutlets);
    return {
      cityCatalog,
      totalOutlets: localOutlets.length,
      allSpots: localOutlets,
      source: "local"
    };
  }

  try {
    const data = await supabaseRest(
      "outlets?select=id,name,city,city_slug,neighborhood,category,best_item,lat,lng&status=eq.approved"
    );

    const allSpots = (Array.isArray(data) ? data : []).map(row => ({
      id: row.id,
      name: row.name,
      city: row.city,
      citySlug: row.city_slug || normalizeCityName(row.city),
      neighborhood: row.neighborhood,
      category: row.category,
      bestItem: row.best_item || "",
      lat: Number(row.lat),
      lng: Number(row.lng)
    }));

    const { cityCatalog } = buildCityCatalog(allSpots);

    return {
      cityCatalog,
      totalOutlets: allSpots.length,
      allSpots,
      source: "supabase"
    };
  } catch (error) {
    console.warn("Falling back to local dataset for city summaries:", error.message);
    const { cityCatalog } = buildCityCatalog(localOutlets);
    return {
      cityCatalog,
      totalOutlets: localOutlets.length,
      allSpots: localOutlets,
      source: "local-fallback",
      warning: error.message
    };
  }
}

export async function fetchOutletsByCity(citySlug) {
  if (!citySlug) {
    return [];
  }

  if (!isSupabaseConfigured) {
    return getLocalCityOutlets(citySlug);
  }

  try {
    const data = await supabaseRest(
      `outlets?select=*&city_slug=eq.${encodeURIComponent(citySlug)}&status=eq.approved&order=created_at.desc`
    );
    return (Array.isArray(data) ? data : []).map(mapRowToOutlet);
  } catch (error) {
    console.warn(`Falling back to local dataset for ${citySlug}:`, error.message);
    return getLocalCityOutlets(citySlug);
  }
}

export async function submitOutlet(form) {
  const { valid, errors } = validateOutletSubmission(form);

  if (!valid) {
    const validationError = new Error("Please fix the highlighted fields.");
    validationError.fieldErrors = errors;
    throw validationError;
  }

  if (!isSupabaseConfigured) {
    throw new Error(
      "Community submissions require Supabase to be configured (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY)."
    );
  }

  const row = mapSubmissionToRow(form);

  try {
    // Use return=minimal because RLS only exposes status = 'approved' on SELECT.
    await supabaseRest("outlets", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: [row],
      timeoutMs: 8000
    });
  } catch (error) {
    if (error.code === "23505" || error.status === 409) {
      throw new Error(
        `"${row.name}" in ${row.city} has already been submitted.`
      );
    }
    throw new Error(error.message || "Could not submit your spot right now.");
  }

  return {
    id: row.id,
    name: row.name,
    city: row.city,
    status: row.status
  };
}
