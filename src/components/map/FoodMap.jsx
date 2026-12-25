import { useEffect, useRef, useState } from "react";
import {
  AttributionControl,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  Popup,
  setWorkerUrl
} from "maplibre-gl";
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import "maplibre-gl/dist/maplibre-gl.css";

setWorkerUrl(maplibreWorkerUrl);

import {
  createCityMarkerElement,
  createSpotMarkerElement,
  createUserLocationElement
} from "../../assets/icons";
import { MAP_STYLES, OSM_FALLBACK_STYLE } from "../../constants/mapStyles";
import { isSoundEnabled, setSoundEnabled } from "../../utils/sounds";

function getDesktopMapPadding() {
  if (typeof window === "undefined") {
    return { top: 72, bottom: 32, left: 32, right: 32 };
  }
  if (window.innerWidth > 960) {
    return { top: 76, bottom: 36, left: 376, right: 48 };
  }
  return { top: 112, bottom: 220, left: 24, right: 24 };
}

export default function FoodMap({
  viewport,
  user,
  outlets,
  cityCatalog,
  activeCity,
  activeOutletId,
  onSelectOutlet,
  onSelectCity,
  onClearSelection,
  onCameraChange,
  onThemeChange
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const hasMountedViewportRef = useRef(false);
  const hasFallbackStyleRef = useRef(false);
  const userMarkerRef = useRef(null);
  const spotMarkersRef = useRef(new Map());
  const cityMarkersRef = useRef([]);
  const onSelectOutletRef = useRef(onSelectOutlet);
  const onSelectCityRef = useRef(onSelectCity);
  const onClearSelectionRef = useRef(onClearSelection);
  const onCameraChangeRef = useRef(onCameraChange);
  const mapInfoRef = useRef(null);
  const [activeStyleId, setActiveStyleId] = useState(MAP_STYLES[0].id);
  const [isLayerMenuOpen, setIsLayerMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());

  function toggleSound() {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
  }

  onSelectOutletRef.current = onSelectOutlet;
  onSelectCityRef.current = onSelectCity;
  onClearSelectionRef.current = onClearSelection;
  onCameraChangeRef.current = onCameraChange;

  useEffect(() => {
    if (!containerRef.current) {
      return undefined;
    }

    const map = new MapLibreMap({
      container: containerRef.current,
      style: MAP_STYLES[0].url,
      center: [viewport.center[1], viewport.center[0]],
      zoom: viewport.zoom,
      attributionControl: false
    });

    map.setPadding(getDesktopMapPadding());

    map.addControl(
      new NavigationControl({ showCompass: false }),
      "bottom-right"
    );
    map.addControl(
      new AttributionControl({ compact: true }),
      "bottom-left"
    );

    map.on("click", () => {
      setIsLayerMenuOpen(false);
    });

    map.on("moveend", () => {
      const center = map.getCenter();
      onCameraChangeRef.current?.({
        center: [Number(center.lat.toFixed(6)), Number(center.lng.toFixed(6))],
        zoom: Number(map.getZoom().toFixed(2))
      });
    });

    const fallbackTimer = window.setTimeout(() => {
      if (!hasFallbackStyleRef.current && !map.isStyleLoaded()) {
        hasFallbackStyleRef.current = true;
        map.setStyle(OSM_FALLBACK_STYLE);
      }
    }, 2500);

    map.on("error", event => {
      const status = event?.error?.status;
      if (!hasFallbackStyleRef.current && !map.isStyleLoaded() && (!status || status >= 400)) {
        hasFallbackStyleRef.current = true;
        map.setStyle(OSM_FALLBACK_STYLE);
      }
    });

    mapRef.current = map;

    function handleResize() {
      map.setPadding(getDesktopMapPadding());
    }

    window.addEventListener("resize", handleResize);

    const spotMarkers = spotMarkersRef.current;

    return () => {
      window.clearTimeout(fallbackTimer);
      window.removeEventListener("resize", handleResize);
      for (const item of spotMarkers.values()) {
        item.marker.remove();
      }
      spotMarkers.clear();
      map.remove();
      mapRef.current = null;
      hasMountedViewportRef.current = false;
    };
    // Initial center/zoom come from initial viewport; subsequent updates use flyTo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleStyleChange(styleOption) {
    setActiveStyleId(styleOption.id);
    setIsLayerMenuOpen(false);
    onThemeChange?.(styleOption.id === "night" ? "night" : "light");
    if (mapRef.current) {
      hasFallbackStyleRef.current = false;
      mapRef.current.setStyle(styleOption.url);
    }
  }

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }

    if (!hasMountedViewportRef.current) {
      hasMountedViewportRef.current = true;
      return;
    }

    map.flyTo({
      center: [viewport.center[1], viewport.center[0]],
      zoom: viewport.zoom,
      padding: getDesktopMapPadding(),
      duration: 950,
      essential: true
    });
  }, [viewport]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return undefined;
    }

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (!user) {
      return undefined;
    }

    const element = createUserLocationElement();
    const userPopup = new Popup({ offset: 14 }).setText("You are here.");
    const marker = new Marker({ element, anchor: "center" })
      .setLngLat([user.lng, user.lat])
      .setPopup(userPopup)
      .addTo(map);

    userMarkerRef.current = marker;

    return () => {
      marker.remove();
      if (userMarkerRef.current === marker) {
        userMarkerRef.current = null;
      }
    };
  }, [user]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return undefined;
    }

    const existing = spotMarkersRef.current;
    const nextIds = new Set(outlets.map(outlet => outlet.id));

    for (const [id, item] of existing.entries()) {
      if (!nextIds.has(id)) {
        item.marker.remove();
        existing.delete(id);
      }
    }

    for (const outlet of outlets) {
      const current = existing.get(outlet.id);
      if (current) {
        current.outlet = outlet;
        if (current.lat !== outlet.lat || current.lng !== outlet.lng) {
          current.marker.setLngLat([outlet.lng, outlet.lat]);
          current.lat = outlet.lat;
          current.lng = outlet.lng;
        }
        continue;
      }

      const element = createSpotMarkerElement(outlet, false);
      const button = element.querySelector(".spot-marker");
      const entry = {
        id: outlet.id,
        outlet,
        lat: outlet.lat,
        lng: outlet.lng,
        element,
        button,
        marker: null
      };

      button.addEventListener("click", event => {
        event.stopPropagation();
        onSelectOutletRef.current(entry.outlet);
      });

      entry.marker = new Marker({ element, anchor: "center" })
        .setLngLat([outlet.lng, outlet.lat])
        .addTo(map);

      existing.set(outlet.id, entry);
    }

    return undefined;
  }, [outlets]);

  useEffect(() => {
    for (const item of spotMarkersRef.current.values()) {
      const isActive = item.id === activeOutletId;
      item.element.classList.toggle("spot-marker-wrap--active", isActive);
      item.button.classList.toggle("spot-marker--active", isActive);
    }
  }, [outlets, activeOutletId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return undefined;
    }

    for (const item of cityMarkersRef.current) {
      item.marker.remove();
    }
    cityMarkersRef.current = [];

    if (activeCity || outlets.length > 0 || !cityCatalog.length) {
      return undefined;
    }

    const nextCityMarkers = cityCatalog.map(city => {
      const element = createCityMarkerElement(city);
      const button = element.querySelector(".city-marker");

      button.addEventListener("click", event => {
        event.stopPropagation();
        onSelectCityRef.current(city);
      });

      const marker = new Marker({ element, anchor: "center" })
        .setLngLat([city.center[1], city.center[0]])
        .addTo(map);

      return { id: city.id, marker };
    });

    cityMarkersRef.current = nextCityMarkers;

    return () => {
      for (const item of nextCityMarkers) {
        item.marker.remove();
      }
      cityMarkersRef.current = [];
    };
  }, [activeCity, outlets.length, cityCatalog]);

  useEffect(() => {
    if (!isLayerMenuOpen) {
      return undefined;
    }

    function handleOutsideOrEscape(event) {
      if (event.type === "keydown" && event.key === "Escape") {
        setIsLayerMenuOpen(false);
        return;
      }
      if (
        event.type === "pointerdown" &&
        mapInfoRef.current &&
        !mapInfoRef.current.contains(event.target)
      ) {
        setIsLayerMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideOrEscape);
    window.addEventListener("keydown", handleOutsideOrEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutsideOrEscape);
      window.removeEventListener("keydown", handleOutsideOrEscape);
    };
  }, [isLayerMenuOpen]);

  return (
    <>
      <div ref={containerRef} className="map-canvas" />

      <div ref={mapInfoRef} className="map-info-wrap">
        {isLayerMenuOpen && (
          <div className="map-style-popover" role="dialog" aria-label="Map appearance">
            <p className="map-style-popover__title">Map style</p>
            <div className="map-style-options">
              {MAP_STYLES.map(styleOption => (
                <button
                  key={styleOption.id}
                  type="button"
                  className={`map-style-pill ${activeStyleId === styleOption.id ? "map-style-pill--active" : ""}`}
                  onClick={() => handleStyleChange(styleOption)}
                >
                  {styleOption.label}
                </button>
              ))}
            </div>
            <div className="map-sound-row">
              <span>Sound effects</span>
              <button
                type="button"
                className={`map-style-pill ${soundOn ? "map-style-pill--active" : ""}`}
                onClick={toggleSound}
              >
                {soundOn ? "On" : "Muted"}
              </button>
            </div>
          </div>
        )}

        <div className="map-bottom-actions">
          <button
            type="button"
            className={`map-info-btn ${!soundOn ? "map-info-btn--muted" : ""}`}
            onClick={toggleSound}
            aria-label={soundOn ? "Mute sound effects" : "Unmute sound effects"}
            aria-pressed={!soundOn}
            title={soundOn ? "Mute sound" : "Unmute sound"}
          >
            {soundOn ? (
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="22" x2="16" y1="9" y2="15" />
                <line x1="16" x2="22" y1="9" y2="15" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className={`map-info-btn ${isLayerMenuOpen ? "map-info-btn--active" : ""}`}
            onClick={() => setIsLayerMenuOpen(prev => !prev)}
            aria-label="Toggle map style options"
            aria-expanded={isLayerMenuOpen}
            title="Map style"
          >
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}
