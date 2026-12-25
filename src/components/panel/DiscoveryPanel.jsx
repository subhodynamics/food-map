import { useEffect, useMemo, useRef } from "react";

import { GEOLOCATION_STATUS } from "../../constants/explorer";
import { formatDistance } from "../../utils/distance";
import SpotDetailCard from "./SpotDetailCard";

function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="empty-card-state">
      <h2>{title}</h2>
      <p>{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="amber-action-btn" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default function DiscoveryPanel({
  cityCatalog,
  activeCityData,
  activeCategory,
  categories,
  activeTag,
  quickFilters,
  searchedArea,
  visibleOutlets,
  activeOutlet,
  referencePoint,
  locationState,
  totalOutlets,
  hasSearchWithoutData,
  isLoadingCity,
  dataError,
  sheetState,
  onChangeSheetState,
  onOpenAddSpot,
  onExploreCity,
  onReset,
  onSelectCategory,
  onSelectTag,
  onFocusOutlet,
  onClearActiveOutlet
}) {
  const isCitySelected = Boolean(activeCityData);
  const activeLabel = activeCityData?.name || searchedArea?.city || null;
  const locationText =
    locationState === GEOLOCATION_STATUS.READY
      ? "Near you"
      : referencePoint.label;

  const activeIndex = activeOutlet
    ? visibleOutlets.findIndex(item => item.id === activeOutlet.id)
    : -1;

  const prevOutlet =
    visibleOutlets.length > 1 && activeIndex >= 0
      ? (() => {
          const prevIdx =
            activeIndex === 0 ? visibleOutlets.length - 1 : activeIndex - 1;
          return { ...visibleOutlets[prevIdx], rank: prevIdx + 1 };
        })()
      : null;

  const nextOutlet =
    visibleOutlets.length > 1 && activeIndex >= 0
      ? (() => {
          const nextIdx = (activeIndex + 1) % visibleOutlets.length;
          return { ...visibleOutlets[nextIdx], rank: nextIdx + 1 };
        })()
      : null;

  const isLoadingCatalog = !cityCatalog.length && !dataError;

  const sheetContext = activeOutlet
    ? `#${activeIndex + 1} of ${visibleOutlets.length}, ${activeOutlet.neighborhood}`
    : activeLabel
      ? `${visibleOutlets.length} ${visibleOutlets.length === 1 ? "spot" : "spots"}`
      : isLoadingCatalog
        ? "Loading atlas"
        : `${cityCatalog.length} cities, ${totalOutlets} spots`;

  const sheetSummary = activeOutlet
    ? activeOutlet.name
    : activeLabel || (isLoadingCatalog ? "Loading curated cities..." : "All India");

  const sheetRef = useRef(null);
  const dragStartRef = useRef(null);
  const latestHeightRef = useRef(null);
  const dragRafRef = useRef(null);
  const didDragRef = useRef(false);

  useEffect(() => {
    return () => {
      if (dragRafRef.current) {
        window.cancelAnimationFrame(dragRafRef.current);
      }
    };
  }, []);

  function clearSheetInlineStyle() {
    const sheetEl = sheetRef.current;
    if (!sheetEl) return;
    sheetEl.style.height = "";
    sheetEl.style.maxHeight = "";
    sheetEl.style.transition = "";
  }

  function cycleSheetState() {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    if (sheetState === "collapsed") {
      onChangeSheetState("half");
    } else if (sheetState === "half") {
      onChangeSheetState("expanded");
    } else {
      onChangeSheetState("collapsed");
    }
  }

  function handlePointerDown(event) {
    if (event.button && event.button !== 0) {
      return;
    }
    if (event.target.closest(".sheet-summary-actions")) {
      return;
    }
    const sheetEl = sheetRef.current;
    if (!sheetEl) {
      return;
    }
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Ignore synthetic events that lack pointer capture support.
    }
    const currentHeight = sheetEl.getBoundingClientRect().height;
    didDragRef.current = false;
    latestHeightRef.current = currentHeight;
    dragStartRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startHeight: currentHeight
    };
  }

  function handlePointerMove(event) {
    if (!dragStartRef.current || dragStartRef.current.pointerId !== event.pointerId) {
      return;
    }
    const deltaY = dragStartRef.current.startY - event.clientY;
    if (Math.abs(deltaY) > 6) {
      didDragRef.current = true;
    }
    const viewportHeight = window.innerHeight || 800;
    const minHeight = 74;
    const maxHeight = Math.round(viewportHeight * 0.88);
    const nextHeight = Math.max(
      minHeight,
      Math.min(maxHeight, dragStartRef.current.startHeight + deltaY)
    );
    latestHeightRef.current = nextHeight;

    if (!dragRafRef.current) {
      dragRafRef.current = window.requestAnimationFrame(() => {
        dragRafRef.current = null;
        const sheetEl = sheetRef.current;
        const h = latestHeightRef.current;
        if (sheetEl && h !== null && dragStartRef.current) {
          sheetEl.style.transition = "none";
          sheetEl.style.height = `${h}px`;
          sheetEl.style.maxHeight = `${h}px`;
        }
      });
    }
  }

  function finishPointerDrag(event) {
    if (!dragStartRef.current) {
      return;
    }
    if (event?.pointerId !== undefined && dragStartRef.current.pointerId !== event.pointerId) {
      return;
    }
    if (dragRafRef.current) {
      window.cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }

    const startHeight = dragStartRef.current.startHeight;
    const finalHeight = latestHeightRef.current ?? startHeight;
    const delta = finalHeight - startHeight;
    const viewportHeight = window.innerHeight || 800;
    const ratio = finalHeight / viewportHeight;

    dragStartRef.current = null;
    latestHeightRef.current = null;
    clearSheetInlineStyle();

    if (!didDragRef.current) {
      return;
    }

    if (delta > 36) {
      onChangeSheetState(sheetState === "collapsed" && ratio < 0.72 ? "half" : "expanded");
    } else if (delta < -36) {
      onChangeSheetState(sheetState === "expanded" && ratio > 0.3 ? "half" : "collapsed");
    } else if (ratio < 0.24) {
      onChangeSheetState("collapsed");
    } else if (ratio > 0.7) {
      onChangeSheetState("expanded");
    } else {
      onChangeSheetState("half");
    }
  }

  const sortedCities = useMemo(
    () =>
      [...cityCatalog].sort(
        (left, right) => right.count - left.count || left.name.localeCompare(right.name)
      ),
    [cityCatalog]
  );

  return (
    <aside
      ref={sheetRef}
      aria-label="Curated spots panel"
      className={`floating-card floating-card--${sheetState}`}
    >
      <div
        className="sheet-controls"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointerDrag}
        onPointerCancel={finishPointerDrag}
        onLostPointerCapture={finishPointerDrag}
      >
        <button
          type="button"
          className="sheet-handle-btn"
          onClick={cycleSheetState}
          aria-label="Toggle spot panel size"
        >
          <span className="sheet-handle" />
        </button>
        <div className="sheet-summary-row">
          <button
            type="button"
            className="sheet-summary-title"
            onClick={cycleSheetState}
          >
            <span className="sheet-summary-eyebrow">{sheetContext}</span>
            <strong>{sheetSummary}</strong>
          </button>
          <div className="sheet-summary-actions">
            {activeOutlet && (
              <button
                type="button"
                className="sheet-toggle-btn"
                onClick={onClearActiveOutlet}
              >
                List
              </button>
            )}
            <button
              type="button"
              className="sheet-toggle-btn"
              onClick={() =>
                onChangeSheetState(sheetState === "collapsed" ? "half" : "collapsed")
              }
            >
              {sheetState === "collapsed" ? "Open" : "Map"}
            </button>
          </div>
        </div>
      </div>

      {activeOutlet && activeIndex >= 0 ? (
        <SpotDetailCard
          key={activeOutlet.id}
          outlet={activeOutlet}
          spotIndex={activeIndex}
          totalSpots={visibleOutlets.length}
          prevOutlet={prevOutlet}
          nextOutlet={nextOutlet}
          onSelectOutlet={onFocusOutlet}
          onBackToList={onClearActiveOutlet}
        />
      ) : (
        <div className="explorer-body">
          <div className="explorer-head">
            <div>
              <h1 className="explorer-title">
                {activeLabel ? activeLabel : "All cities"}
              </h1>
              <p className="explorer-subtitle">
                {activeLabel
                  ? `${visibleOutlets.length} ${visibleOutlets.length === 1 ? "spot" : "spots"} · Sorted by ${locationText}`
                  : isLoadingCatalog
                    ? "Loading cities across India..."
                    : `${totalOutlets} curated spots across ${cityCatalog.length} cities`}
              </p>
            </div>
            {(isCitySelected || hasSearchWithoutData) && (
              <button type="button" className="text-reset-btn" onClick={onReset}>
                All India
              </button>
            )}
          </div>

          {dataError && <p className="card-warning">{dataError}</p>}

          {isCitySelected && (
            <div className="filter-section">
              <div className="pill-scroll-row" role="group" aria-label="Categories">
                {categories.map(category => (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={activeCategory === category}
                    className={`filter-pill ${activeCategory === category ? "filter-pill--dark" : ""}`}
                    onClick={() => onSelectCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isCitySelected && quickFilters.length > 0 && (
            <div className="filter-section">
              <div className="pill-scroll-row" role="group" aria-label="Vibe and tags">
                {quickFilters.map(tag => (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={activeTag === tag}
                    className={`filter-pill filter-pill--soft ${activeTag === tag ? "filter-pill--accent" : ""}`}
                    onClick={() => onSelectTag(tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isCitySelected ? (
            isLoadingCity ? (
              <div className="empty-card-state">
                <h2>Loading spots</h2>
                <p>Fetching recommendations for {activeCityData.name}...</p>
              </div>
            ) : visibleOutlets.length ? (
              <div className="shortlist-block">
                <div className="shortlist-rows">
                  {visibleOutlets.map(outlet => (
                    <button
                      key={outlet.id}
                      type="button"
                      className="shortlist-row"
                      onClick={() => onFocusOutlet(outlet)}
                    >
                      <span className="shortlist-row__main">
                        <span className="shortlist-row__title">{outlet.name}</span>
                        <span className="shortlist-row__order">
                          Order: {outlet.bestItem}
                        </span>
                        <span className="shortlist-row__sub">
                          {outlet.neighborhood}
                        </span>
                      </span>
                      <span className="shortlist-row__right">
                        <span className="shortlist-row__cat">{outlet.category}</span>
                        <span className="shortlist-row__dist">
                          {formatDistance(outlet.distanceKm, outlet.distanceReferenceLabel)}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <EmptyState
                title="No spots match this filter."
                description="Try clearing the category or tag filter, or add a hidden favourite."
                actionLabel="Add a spot"
                onAction={onOpenAddSpot}
              />
            )
          ) : hasSearchWithoutData ? (
            <EmptyState
              title={`No curated spots in ${searchedArea.city} yet.`}
              description="The map found the area, but there are no approved spots here yet. Know a local favourite?"
              actionLabel="Add a spot"
              onAction={onOpenAddSpot}
            />
          ) : isLoadingCatalog ? (
            <EmptyState
              title="Loading the atlas"
              description="Fetching curated cities and local recommendations..."
            />
          ) : (
            <div className="city-directory">
              <p className="city-directory__intro">
                Neighborhood cafes, bakeries, and local kitchens worth going out of your way for.
              </p>
              <div className="city-directory__list">
                {sortedCities.map(city => (
                  <button
                    key={city.id}
                    type="button"
                    className="city-directory__row"
                    onClick={() => onExploreCity(city)}
                  >
                    <span className="city-directory__name">{city.name}</span>
                    <span className="city-directory__meta">
                      <span>
                        {city.count} {city.count === 1 ? "spot" : "spots"}
                      </span>
                      <svg
                        viewBox="0 0 24 24"
                        width="14"
                        height="14"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m9 18 6-6-6-6" />
                      </svg>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
