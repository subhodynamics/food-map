import { formatDistance } from "../../utils/distance";
import { getGoogleMapsDirectionsUrl } from "../../utils/maps";

const PRICE_TIER_META = {
  "₹": "Budget",
  "₹₹": "Moderate",
  "₹₹₹": "Splurge"
};

export default function SpotDetailCard({
  outlet,
  spotIndex,
  totalSpots,
  prevOutlet,
  nextOutlet,
  onSelectOutlet,
  onBackToList
}) {
  const priceLabel = PRICE_TIER_META[outlet.priceRange] || "Moderate";
  const distanceText = formatDistance(outlet.distanceKm, outlet.distanceReferenceLabel);

  return (
    <div className="spot-detail">
      <div className="spot-detail__top">
        <button
          type="button"
          className="detail-back-btn"
          onClick={onBackToList}
          aria-label="Back to shortlist"
        >
          <svg
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
          <span>All spots</span>
        </button>

        <span className="detail-counter">
          {spotIndex + 1} of {totalSpots}
        </span>
      </div>

      <div className="spot-detail__body">
        <p className="spot-detail__category-line">
          {outlet.category} · {outlet.city}
        </p>

        <h1 className="spot-detail__title">{outlet.name}</h1>
        <p className="spot-detail__subtitle">
          {outlet.neighborhood}
          {distanceText ? ` · ${distanceText}` : ""}
          {outlet.priceRange ? ` · ${outlet.priceRange} (${priceLabel})` : ""}
        </p>

        <div className="spot-best-order">
          <span className="spot-best-order__label">Best thing to order</span>
          <strong className="spot-best-order__value">{outlet.bestItem}</strong>
        </div>

        <a
          className="directions-btn"
          href={getGoogleMapsDirectionsUrl(outlet)}
          target="_blank"
          rel="noreferrer"
        >
          <span>Directions on Google Maps</span>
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
            <path d="M7 17 17 7" />
            <path d="M7 7h10v10" />
          </svg>
        </a>

        <p className="spot-detail__story">{outlet.whyUnderrated}</p>

        <dl className="spot-meta-table">
          <div className="spot-meta-row">
            <dt>Known for</dt>
            <dd>{outlet.knownFor}</dd>
          </div>
          <div className="spot-meta-row">
            <dt>Vibe</dt>
            <dd>{outlet.vibe}</dd>
          </div>
          <div className="spot-meta-row">
            <dt>Curated by</dt>
            <dd>{outlet.curatedBy}</dd>
          </div>
          <div className="spot-meta-row">
            <dt>Verified</dt>
            <dd>{outlet.lastVerified}</dd>
          </div>
        </dl>

        {outlet.tags.length > 0 && (
          <p className="spot-detail__tags-line">
            {outlet.tags.join(" · ")}
          </p>
        )}
      </div>

      {totalSpots > 1 && (
        <div className="spot-detail__footer">
          <button
            type="button"
            className="footer-nav-btn"
            onClick={() => prevOutlet && onSelectOutlet(prevOutlet)}
            disabled={!prevOutlet}
          >
            ← {prevOutlet?.name}
          </button>
          <button
            type="button"
            className="footer-nav-btn footer-nav-btn--right"
            onClick={() => nextOutlet && onSelectOutlet(nextOutlet)}
            disabled={!nextOutlet}
          >
            {nextOutlet?.name} →
          </button>
        </div>
      )}
    </div>
  );
}
