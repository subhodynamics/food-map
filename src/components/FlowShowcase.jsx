import { useEffect, useRef, useState } from "react";

const FLOWS = [
  {
    id: "order",
    label: "Best order",
    stepIndex: 1
  },
  {
    id: "city",
    label: "Find place",
    stepIndex: 0
  },
  {
    id: "surprise",
    label: "Surprise me",
    stepIndex: 1
  },
  {
    id: "add",
    label: "Add spot",
    stepIndex: 2
  }
];

const PROCESS_STEPS = ["Pick city", "See order", "Go eat"];

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

export default function FlowShowcase({ sampleSpot, cityName = "Bengaluru" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const stageRef = useRef(null);
  const tabRefs = useRef([]);
  const pinnedByUserRef = useRef(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return undefined;
    }
    const observer = new IntersectionObserver(
      entries => {
        setIsVisible(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isPaused || !isVisible || prefersReducedMotion()) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setActiveIndex(prev => (prev + 1) % FLOWS.length);
    }, 3600);

    return () => window.clearInterval(timer);
  }, [isPaused, isVisible]);

  const activeFlow = FLOWS[activeIndex];
  const spotName = sampleSpot?.name || "Mara Coffee & Roasters";
  const spotArea = sampleSpot?.neighborhood || "Koramangala";
  const spotOrder = sampleSpot?.bestItem || "House pour-over";

  function handleTabKeyDown(event, idx) {
    let nextIdx = null;
    if (event.key === "ArrowRight") {
      nextIdx = (idx + 1) % FLOWS.length;
    } else if (event.key === "ArrowLeft") {
      nextIdx = (idx - 1 + FLOWS.length) % FLOWS.length;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = FLOWS.length - 1;
    }
    if (nextIdx === null) {
      return;
    }
    event.preventDefault();
    pinnedByUserRef.current = true;
    setActiveIndex(nextIdx);
    setIsPaused(true);
    tabRefs.current[nextIdx]?.focus();
  }

  return (
    <div
      ref={stageRef}
      className={`flow-stage ${!isVisible ? "flow-stage--offscreen" : ""}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        if (!pinnedByUserRef.current) {
          setIsPaused(false);
        }
      }}
      onFocus={() => setIsPaused(true)}
      onBlur={event => {
        if (
          !event.currentTarget.contains(event.relatedTarget) &&
          !pinnedByUserRef.current
        ) {
          setIsPaused(false);
        }
      }}
      aria-label="How OnSpot works"
    >
      <div className="flow-tabs" role="tablist" aria-label="Product flows">
        {FLOWS.map((flow, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={flow.id}
              ref={el => {
                tabRefs.current[idx] = el;
              }}
              id={`flow-tab-${flow.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`flow-panel-${flow.id}`}
              tabIndex={isActive ? 0 : -1}
              className={`flow-tab ${isActive ? "flow-tab--active" : ""}`}
              onKeyDown={event => handleTabKeyDown(event, idx)}
              onClick={() => {
                pinnedByUserRef.current = true;
                setActiveIndex(idx);
                setIsPaused(true);
              }}
            >
              <span>{flow.label}</span>
              {isActive && !isPaused && isVisible && (
                <span className="flow-tab__bar" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      <div
        className="flow-canvas"
        key={activeFlow.id}
        role="tabpanel"
        id={`flow-panel-${activeFlow.id}`}
        aria-labelledby={`flow-tab-${activeFlow.id}`}
      >
        {activeFlow.id === "order" && (
          <div className="anim-scene anim-order">
            <div className="anim-order__card">
              <div className="anim-order__top">
                <span className="anim-order__pin-dot" />
                <div>
                  <strong>{spotName}</strong>
                  <span>{spotArea}</span>
                </div>
              </div>

              <div className="anim-order__dish anim-order__dish--accent">
                <span>Best thing to order</span>
                <strong>{spotOrder}</strong>
              </div>

              <div className="anim-order__route">
                <span className="anim-order__btn">Google Maps →</span>
                <svg
                  viewBox="0 0 120 28"
                  className="anim-order__svg"
                  aria-hidden="true"
                >
                  <path
                    d="M4 22 C 36 22, 52 6, 114 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeDasharray="130"
                    className="anim-route-path"
                  />
                  <circle cx="114" cy="6" r="4" fill="var(--accent)" />
                </svg>
              </div>
            </div>
          </div>
        )}

        {activeFlow.id === "city" && (
          <div className="anim-scene anim-city">
            <div className="anim-city__pills">
              <span className="anim-pill anim-pill--selected">{cityName}</span>
              <span className="anim-pill">Mumbai</span>
              <span className="anim-pill">Kolkata</span>
            </div>

            <div className="anim-radar">
              <span className="anim-radar__ring anim-radar__ring--1" />
              <span className="anim-radar__ring anim-radar__ring--2" />
              <span className="anim-radar__user" />
              <span className="anim-pin anim-pin--1" />
              <span className="anim-pin anim-pin--2" />
              <span className="anim-pin anim-pin--3" />
            </div>

            <div className="anim-list">
              <div className="anim-list__row anim-list__row--1">
                <div>
                  <strong>{spotName}</strong>
                  <small>Order: {spotOrder}</small>
                </div>
                <span>450 m</span>
              </div>
              <div className="anim-list__row anim-list__row--2">
                <div>
                  <strong>South Kitchen</strong>
                  <small>Order: Shavige bath</small>
                </div>
                <span>1.2 km</span>
              </div>
            </div>
          </div>
        )}

        {activeFlow.id === "surprise" && (
          <div className="anim-scene anim-surprise">
            <div className="anim-surprise__orbit">
              <span className="anim-orbit-dot anim-orbit-dot--1" />
              <span className="anim-orbit-dot anim-orbit-dot--2" />
              <span className="anim-orbit-dot anim-orbit-dot--3" />
              <span className="anim-surprise__btn">Surprise me</span>
            </div>

            <div className="anim-surprise__result">
              <span className="anim-surprise__tag">{spotArea}</span>
              <strong>{spotName}</strong>
              <span className="anim-surprise__order">
                Best order: {spotOrder}
              </span>
            </div>
          </div>
        )}

        {activeFlow.id === "add" && (
          <div className="anim-scene anim-add">
            <div className="anim-add__map">
              <span className="anim-add__crosshair" />
              <span className="anim-add__drop-pin" />
            </div>

            <div className="anim-add__form">
              <div className="anim-add__field anim-add__field--1">
                <span>Spot</span>
                <span className="anim-type-line" />
              </div>
              <div className="anim-add__field anim-add__field--2">
                <span>Best order</span>
                <span className="anim-type-line anim-type-line--short" />
              </div>
              <div className="anim-add__submit">
                <span>Pin added</span>
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flow-process" aria-label="Process">
        {PROCESS_STEPS.map((label, idx) => {
          const isStepActive = idx <= activeFlow.stepIndex;
          return (
            <div
              key={label}
              className={`flow-process__step ${
                isStepActive ? "flow-process__step--active" : ""
              }`}
            >
              <span className="flow-process__node" />
              <span className="flow-process__label">{label}</span>
            </div>
          );
        })}
        <div className="flow-process__track" aria-hidden="true">
          <div
            className="flow-process__fill"
            style={{
              transform: `scaleX(${(activeFlow.stepIndex + 1) / PROCESS_STEPS.length})`
            }}
          />
        </div>
      </div>
    </div>
  );
}
