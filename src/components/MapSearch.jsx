import { useEffect, useRef, useState } from "react";

import { getResultCityName, normalizeCityName } from "../utils/city";

export default function MapSearch({
  cityOptions,
  searchableOutlets,
  onPlaceSelect,
  onSelectSpot
}) {
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const [searchText, setSearchText] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  useEffect(() => {
    function handleOutsidePointer(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsidePointer);
    return () => document.removeEventListener("pointerdown", handleOutsidePointer);
  }, []);

  const query = searchText.trim().toLowerCase();

  const matchingCities = query
    ? cityOptions.filter(city => city.name.toLowerCase().includes(query)).slice(0, 4)
    : cityOptions.slice(0, 5);

  const matchingSpots = query
    ? searchableOutlets
        .filter(outlet => {
          const haystack = `${outlet.name} ${outlet.neighborhood} ${outlet.category} ${outlet.bestItem} ${outlet.city}`.toLowerCase();
          return haystack.includes(query);
        })
        .slice(0, 6)
    : [];

  const allOptions = [
    ...matchingSpots.map(spot => ({ id: `spot-${spot.id}`, type: "spot", spot })),
    ...matchingCities.map(city => ({ id: `city-${city.id}`, type: "city", city })),
    ...(query ? [{ id: "search-place", type: "search" }] : [])
  ];

  const activeIndex =
    highlightedIndex >= 0 && highlightedIndex < allOptions.length
      ? highlightedIndex
      : -1;
  const activeOption = activeIndex >= 0 ? allOptions[activeIndex] : null;

  function selectSpotOption(spot) {
    onSelectSpot(spot);
    setSearchText(spot.name);
    setIsOpen(false);
    setHighlightedIndex(-1);
  }

  function selectCityOption(city) {
    onPlaceSelect({
      lat: city.center[0],
      lng: city.center[1],
      city: city.name,
      label: city.name
    });
    setSearchText(city.name);
    setIsOpen(false);
    setHighlightedIndex(-1);
  }

  function activateOption(option) {
    if (!option) {
      return;
    }
    if (option.type === "spot") {
      selectSpotOption(option.spot);
    } else if (option.type === "city") {
      selectCityOption(option.city);
    } else {
      searchPlace();
    }
  }

  async function searchPlace() {
    const trimmedSearch = searchText.trim();
    if (!trimmedSearch || isSearching) {
      return;
    }

    setIsSearching(true);
    setError("");

    try {
      const normalizedQuery = normalizeCityName(trimmedSearch);
      const localCityMatch = cityOptions.find(city => city.id === normalizedQuery);

      if (localCityMatch) {
        onPlaceSelect({
          lat: localCityMatch.center[0],
          lng: localCityMatch.center[1],
          city: localCityMatch.name,
          label: localCityMatch.name
        });
        setIsOpen(false);
        return;
      }

      if (matchingSpots.length === 1) {
        onSelectSpot(matchingSpots[0]);
        setIsOpen(false);
        return;
      }

      const photonResponse = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(trimmedSearch)}&limit=1&lang=en`
      );

      if (photonResponse.ok) {
        const photonData = await photonResponse.json();
        const feature = photonData.features?.[0];

        if (feature?.geometry?.coordinates?.length >= 2) {
          const [lng, lat] = feature.geometry.coordinates;
          const props = feature.properties || {};
          const detectedCity =
            props.city || props.name || props.county || props.state || trimmedSearch;
          const labelParts = [props.name || props.city, props.state, props.country]
            .filter(Boolean)
            .slice(0, 2);

          onPlaceSelect({
            lat,
            lng,
            city: detectedCity,
            label: labelParts.join(", ") || detectedCity
          });
          setIsOpen(false);
          return;
        }
      }

      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&q=${encodeURIComponent(trimmedSearch)}`
      );

      if (!response.ok) {
        throw new Error("Unable to search right now.");
      }

      const data = await response.json();

      if (!data.length) {
        setError("No place found. Try Bengaluru, Mumbai, or a neighborhood.");
        return;
      }

      const bestMatch = data[0];
      const detectedCity = getResultCityName(bestMatch, trimmedSearch);

      onPlaceSelect({
        lat: parseFloat(bestMatch.lat),
        lng: parseFloat(bestMatch.lon),
        city: detectedCity,
        label: bestMatch.display_name.split(",").slice(0, 2).join(", ")
      });
      setIsOpen(false);
    } catch (searchError) {
      setError(searchError.message || "Search failed. Try again.");
    } finally {
      setIsSearching(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (activeOption) {
      activateOption(activeOption);
      return;
    }
    searchPlace();
  }

  const showDropdown =
    isOpen && (matchingCities.length > 0 || matchingSpots.length > 0 || query.length > 0 || Boolean(error));

  function handleInputKeyDown(event) {
    if (event.key === "Escape") {
      setIsOpen(false);
      setHighlightedIndex(-1);
      inputRef.current?.blur();
      return;
    }
    if (!allOptions.length) {
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsOpen(true);
      setHighlightedIndex(prev => (prev + 1) % allOptions.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);
      setHighlightedIndex(prev => (prev <= 0 ? allOptions.length - 1 : prev - 1));
    } else if (event.key === "Home" && showDropdown) {
      event.preventDefault();
      setHighlightedIndex(0);
    } else if (event.key === "End" && showDropdown) {
      event.preventDefault();
      setHighlightedIndex(allOptions.length - 1);
    }
  }

  return (
    <div ref={containerRef} className="top-search-wrap">
      <form className="search-pill" onSubmit={handleSubmit}>
        <svg
          className="search-pill__icon"
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>

        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-controls="map-search-listbox"
          aria-activedescendant={
            showDropdown && activeOption ? `map-search-opt-${activeOption.id}` : undefined
          }
          placeholder="Search cities, neighborhoods, or spots..."
          value={searchText}
          onFocus={() => setIsOpen(true)}
          onChange={event => {
            setSearchText(event.target.value);
            setIsOpen(true);
            setHighlightedIndex(-1);
            if (error) setError("");
          }}
          onKeyDown={handleInputKeyDown}
          aria-label="Search places, cities, or hidden food spots"
          aria-expanded={showDropdown}
        />

        {searchText && (
          <button
            type="button"
            className="search-pill__clear"
            onClick={() => {
              setSearchText("");
              setError("");
              setHighlightedIndex(-1);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
          >
            <svg
              viewBox="0 0 24 24"
              width="13"
              height="13"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        )}
      </form>

      {showDropdown && (
        <div
          id="map-search-listbox"
          className="search-dropdown"
          role="listbox"
          aria-label="Search suggestions"
        >
          {error && (
            <p className="search-dropdown__error" role="alert">
              {error}
            </p>
          )}

          {matchingSpots.length > 0 && (
            <div
              className="search-dropdown__group"
              role="group"
              aria-labelledby="search-group-spots"
            >
              <p id="search-group-spots" className="search-dropdown__label">
                Hidden spots
              </p>
              {matchingSpots.map((spot, idx) => {
                const isSelected = activeIndex === idx;
                return (
                  <button
                    key={spot.id}
                    id={`map-search-opt-spot-${spot.id}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`search-dropdown__item ${isSelected ? "search-dropdown__item--active" : ""}`}
                    onClick={() => selectSpotOption(spot)}
                  >
                    <span className="search-dropdown__title">
                      {spot.name}
                      {spot.bestItem ? (
                        <span className="search-dropdown__order">
                          {" "}
                          · Order: {spot.bestItem}
                        </span>
                      ) : null}
                    </span>
                    <span className="search-dropdown__meta">
                      <span>
                        {spot.neighborhood}, {spot.city}
                      </span>
                      <span className="search-dropdown__cat">{spot.category}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {matchingCities.length > 0 && (
            <div
              className="search-dropdown__group"
              role="group"
              aria-labelledby="search-group-cities"
            >
              <p id="search-group-cities" className="search-dropdown__label">
                {query ? "Cities" : "Curated cities"}
              </p>
              {matchingCities.map((city, idx) => {
                const optionIndex = matchingSpots.length + idx;
                const isSelected = activeIndex === optionIndex;
                return (
                  <button
                    key={city.id}
                    id={`map-search-opt-city-${city.id}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`search-dropdown__item ${isSelected ? "search-dropdown__item--active" : ""}`}
                    onClick={() => selectCityOption(city)}
                  >
                    <span className="search-dropdown__title">{city.name}</span>
                    <span className="search-dropdown__meta">
                      {city.count} curated spots
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {query && (
            <button
              id="map-search-opt-search-place"
              type="button"
              role="option"
              aria-selected={activeIndex === allOptions.length - 1}
              className={`search-dropdown__item search-dropdown__item--action ${
                activeIndex === allOptions.length - 1
                  ? "search-dropdown__item--active"
                  : ""
              }`}
              onClick={searchPlace}
              disabled={isSearching}
            >
              <span className="search-dropdown__title">
                {isSearching
                  ? `Searching "${searchText.trim()}"...`
                  : `Find "${searchText.trim()}" on map`}
              </span>
              <span className="search-dropdown__meta">Press Enter</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
