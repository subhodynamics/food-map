import { useEffect, useRef, useState } from "react";

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

function useInViewport(ref) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return undefined;
    }
    const observer = new IntersectionObserver(
      entries => {
        setIsVisible(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  return isVisible;
}

const LOAD_STAGES = [
  {
    id: "home",
    label: "1. Open home",
    note: "Home and Nerdly load only ~209 kB of JS (~67 kB gzip).",
    bars: [
      { name: "/ & /nerdly entry", size: "~209 kB", width: "18%", accent: true, active: true },
      { name: "/explore (MapLibre + worker)", size: "waiting", width: "100%", accent: false, active: false },
      { name: "AddSpotModal", size: "waiting", width: "6%", accent: true, active: false }
    ]
  },
  {
    id: "explore",
    label: "2. Open map",
    note: "The 1.13 MB map engine and 551 kB worker download on demand.",
    bars: [
      { name: "/ & /nerdly entry", size: "cached", width: "18%", accent: true, active: true },
      { name: "/explore (MapLibre + worker)", size: "1.13 MB + 551 kB", width: "100%", accent: false, active: true },
      { name: "AddSpotModal", size: "waiting", width: "6%", accent: true, active: false }
    ]
  },
  {
    id: "add",
    label: "3. Tap + Add spot",
    note: "The submission form (11.6 kB) loads only when someone adds a place.",
    bars: [
      { name: "/ & /nerdly entry", size: "cached", width: "18%", accent: true, active: true },
      { name: "/explore (MapLibre + worker)", size: "cached", width: "100%", accent: false, active: true },
      { name: "AddSpotModal", size: "11.6 kB", width: "6%", accent: true, active: true }
    ]
  }
];

export function BundleSplitDiagram() {
  const figureRef = useRef(null);
  const isVisible = useInViewport(figureRef);
  const [stageIdx, setStageIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!isVisible || isPaused || prefersReducedMotion()) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setStageIdx(prev => (prev + 1) % LOAD_STAGES.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isVisible, isPaused]);

  const stage = LOAD_STAGES[stageIdx];

  return (
    <figure
      ref={figureRef}
      className={`nerdly-diagram ${!isVisible ? "nerdly-diagram--paused" : ""}`}
      aria-label="On-demand code loading sequence"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="nerdly-diagram__head">
        <figcaption className="nerdly-diagram__caption">
          Download split: code loads only when you reach each step
        </figcaption>
        <div className="nerdly-step-pills" role="group" aria-label="Loading steps">
          {LOAD_STAGES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={idx === stageIdx}
              className={`nerdly-step-pill ${idx === stageIdx ? "nerdly-step-pill--active" : ""}`}
              onClick={() => {
                setStageIdx(idx);
                setIsPaused(true);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <p className="nerdly-diagram__note">{stage.note}</p>

      <div className="nerdly-bars">
        {stage.bars.map(bar => (
          <div
            key={bar.name}
            className={`nerdly-bar-row ${bar.active ? "nerdly-bar-row--active" : "nerdly-bar-row--idle"}`}
          >
            <div className="nerdly-bar-row__head">
              <span>{bar.name}</span>
              <code>{bar.size}</code>
            </div>
            <div className="nerdly-bar-track">
              <span
                className={`nerdly-bar-fill ${bar.accent ? "nerdly-bar-fill--accent" : ""}`}
                style={{ width: bar.active ? bar.width : "0%" }}
              />
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}

export function DataPipelineDiagram() {
  const figureRef = useRef(null);
  const isVisible = useInViewport(figureRef);
  const [mode, setMode] = useState("live");
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!isVisible || isPaused || prefersReducedMotion()) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setMode(prev => (prev === "live" ? "fallback" : "live"));
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isVisible, isPaused]);

  const isFallback = mode === "fallback";

  return (
    <figure
      ref={figureRef}
      className={`nerdly-diagram ${!isVisible ? "nerdly-diagram--paused" : ""}`}
      aria-label="Request and offline fallback flow diagram"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="nerdly-diagram__head">
        <figcaption className="nerdly-diagram__caption">
          Data pipeline: instant local data with a 3-second database cap
        </figcaption>
        <div className="nerdly-step-pills" role="group" aria-label="Network state">
          <button
            type="button"
            aria-pressed={!isFallback}
            className={`nerdly-step-pill ${!isFallback ? "nerdly-step-pill--active" : ""}`}
            onClick={() => {
              setMode("live");
              setIsPaused(true);
            }}
          >
            Fast network (&lt;3s)
          </button>
          <button
            type="button"
            aria-pressed={isFallback}
            className={`nerdly-step-pill ${isFallback ? "nerdly-step-pill--active" : ""}`}
            onClick={() => {
              setMode("fallback");
              setIsPaused(true);
            }}
          >
            Slow / offline (&gt;3s)
          </button>
        </div>
      </div>

      <p className="nerdly-diagram__note">
        {isFallback
          ? "After 3 seconds without a reply, OnSpot switches automatically to cached spots and the built-in starter file."
          : "Supabase responds within 3 seconds and updates the 5-minute browser cache with the latest approved spots."}
      </p>

      <div className="nerdly-flow">
        <div className="nerdly-flow__node nerdly-flow__node--lit">
          <strong>Browser / Link Bot</strong>
          <span>/bengaluru/spot</span>
        </div>

        <svg viewBox="0 0 44 16" className="nerdly-flow__arrow" aria-hidden="true">
          <line x1="2" y1="8" x2="36" y2="8" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" className="nerdly-dash-line" />
          <circle cx="8" cy="8" r="3" fill="var(--accent)" className="nerdly-packet" />
          <polygon points="35,4 42,8 35,12" fill="var(--accent)" />
        </svg>

        <div className="nerdly-flow__node nerdly-flow__node--accent">
          <strong>api/render.js</strong>
          <span>Page title &amp; preview card</span>
        </div>

        <svg viewBox="0 0 44 16" className="nerdly-flow__arrow" aria-hidden="true">
          <line x1="2" y1="8" x2="36" y2="8" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" className="nerdly-dash-line" />
          <circle cx="8" cy="8" r="3" fill="var(--accent)" className="nerdly-packet nerdly-packet--delay" />
          <polygon points="35,4 42,8 35,12" fill="var(--accent)" />
        </svg>

        <div className="nerdly-flow__branch">
          <div
            className={`nerdly-flow__node ${!isFallback ? "nerdly-flow__node--lit" : "nerdly-flow__node--dim"}`}
          >
            <strong>Supabase Database</strong>
            <span>{isFallback ? "Timed out at 3s" : "200 OK · Live spots"}</span>
          </div>
          <div
            className={`nerdly-flow__node nerdly-flow__node--muted ${isFallback ? "nerdly-flow__node--accent" : ""}`}
          >
            <strong>Offline Backup</strong>
            <span>{isFallback ? "Active · Cache + outlets.js" : "Standby"}</span>
          </div>
        </div>
      </div>
    </figure>
  );
}

const SPOTS_DEMO = [
  { id: "mara-coffee", name: "Mara Coffee", dist: "450 m", x: 38, y: 34 },
  { id: "south-kitchen", name: "South Kitchen", dist: "1.2 km", x: 66, y: 42 },
  { id: "thom-bakery", name: "Thom Bakery", dist: "2.1 km", x: 26, y: 72 }
];

export function DistanceAndUrlDiagram() {
  const figureRef = useRef(null);
  const isVisible = useInViewport(figureRef);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!isVisible || isPaused || prefersReducedMotion()) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setActiveIdx(prev => (prev + 1) % SPOTS_DEMO.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [isVisible, isPaused]);

  const activeSpot = SPOTS_DEMO[activeIdx];

  return (
    <figure
      ref={figureRef}
      className={`nerdly-diagram ${!isVisible ? "nerdly-diagram--paused" : ""}`}
      aria-label="Distance sorting and clean URL sync animation"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <figcaption className="nerdly-diagram__caption">
        Distance sorting &amp; live link sync: tap any pin and the URL updates
      </figcaption>

      <div className="nerdly-geo-grid">
        <div className="nerdly-radar-box" aria-hidden="true">
          <span className="nerdly-radar-ring nerdly-radar-ring--1" />
          <span className="nerdly-radar-ring nerdly-radar-ring--2" />
          <span className="nerdly-radar-you" title="You" />
          {SPOTS_DEMO.map((spot, idx) => (
            <button
              key={spot.id}
              type="button"
              tabIndex={-1}
              className={`nerdly-radar-pin ${idx === activeIdx ? "nerdly-radar-pin--active" : ""}`}
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              onClick={() => {
                setActiveIdx(idx);
                setIsPaused(true);
              }}
            >
              <span className="nerdly-radar-pin__dot" />
              <span className="nerdly-radar-pin__tag">{spot.dist}</span>
            </button>
          ))}
        </div>

        <div className="nerdly-geo-info">
          <div className="nerdly-url-bar" aria-live="polite">
            <span className="nerdly-url-bar__lock" aria-hidden="true">●</span>
            <code>onspot.app/bengaluru/{activeSpot.id}</code>
          </div>
          <div className="nerdly-geo-list">
            {SPOTS_DEMO.map((spot, idx) => (
              <button
                key={spot.id}
                type="button"
                aria-pressed={idx === activeIdx}
                className={`nerdly-geo-row ${idx === activeIdx ? "nerdly-geo-row--active" : ""}`}
                onClick={() => {
                  setActiveIdx(idx);
                  setIsPaused(true);
                }}
              >
                <span>#{idx + 1} {spot.name}</span>
                <code>{spot.dist}</code>
              </button>
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}

const DEMO_PINS = [
  { id: 1, x: 24, y: 34, coffee: true },
  { id: 2, x: 56, y: 28, coffee: false },
  { id: 3, x: 74, y: 56, coffee: true },
  { id: 4, x: 38, y: 68, coffee: false }
];

export function MobileAndPinsDiagram() {
  const figureRef = useRef(null);
  const isVisible = useInViewport(figureRef);
  const [sheetExpanded, setSheetExpanded] = useState(false);
  const [coffeeOnly, setCoffeeOnly] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!isVisible || isPaused || prefersReducedMotion()) {
      return undefined;
    }
    let step = 0;
    const timer = window.setInterval(() => {
      step = (step + 1) % 4;
      setSheetExpanded(step === 1 || step === 2);
      setCoffeeOnly(step === 2 || step === 3);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isVisible, isPaused]);

  return (
    <figure
      ref={figureRef}
      className={`nerdly-diagram ${!isVisible ? "nerdly-diagram--paused" : ""}`}
      aria-label="Mobile sheet and steady map pins animation"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="nerdly-diagram__head">
        <figcaption className="nerdly-diagram__caption">
          Mobile sheet &amp; steady pins: controls tuck away cleanly and pins stay put
        </figcaption>
        <div className="nerdly-step-pills" role="group" aria-label="Interactive demo controls">
          <button
            type="button"
            aria-pressed={sheetExpanded}
            className={`nerdly-step-pill ${sheetExpanded ? "nerdly-step-pill--active" : ""}`}
            onClick={() => {
              setSheetExpanded(prev => !prev);
              setIsPaused(true);
            }}
          >
            {sheetExpanded ? "Half sheet" : "Expand sheet"}
          </button>
          <button
            type="button"
            aria-pressed={coffeeOnly}
            className={`nerdly-step-pill ${coffeeOnly ? "nerdly-step-pill--active" : ""}`}
            onClick={() => {
              setCoffeeOnly(prev => !prev);
              setIsPaused(true);
            }}
          >
            {coffeeOnly ? "Show all pins" : "Filter Coffee"}
          </button>
        </div>
      </div>

      <div className="nerdly-phone-split">
        <div className="nerdly-mini-phone" aria-hidden="true">
          <div className="nerdly-mini-phone__top">
            <span className="nerdly-mini-search" />
          </div>
          <div
            className={`nerdly-mini-controls ${sheetExpanded ? "nerdly-mini-controls--hidden" : ""}`}
          >
            <span>+</span>
            <span>-</span>
          </div>
          <div className="nerdly-mini-map">
            {DEMO_PINS.map(pin => {
              const visible = !coffeeOnly || pin.coffee;
              return (
                <span
                  key={pin.id}
                  className={`nerdly-mini-pin ${visible ? "" : "nerdly-mini-pin--out"}`}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                />
              );
            })}
          </div>
          <div
            className={`nerdly-mini-sheet ${sheetExpanded ? "nerdly-mini-sheet--expanded" : ""}`}
          >
            <span className="nerdly-mini-handle" />
            <span className="nerdly-mini-line" />
            <span className="nerdly-mini-line nerdly-mini-line--short" />
          </div>
        </div>

        <div className="nerdly-phone-notes">
          <div className="nerdly-phone-stat">
            <strong>Sheet state</strong>
            <span>
              {sheetExpanded
                ? "Expanded: zoom buttons fade out cleanly"
                : "Half: zoom buttons sit safely below search"}
            </span>
          </div>
          <div className="nerdly-phone-stat">
            <strong>DOM pin updates</strong>
            <span>
              {coffeeOnly
                ? "2 non-matching pins removed; 2 coffee pins stay mounted"
                : "All 4 pins mounted; resizing the sheet redraws 0 pins"}
            </span>
          </div>
        </div>
      </div>
    </figure>
  );
}
