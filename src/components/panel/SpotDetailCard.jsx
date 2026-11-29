import { getCategoryIconSvg, getCategoryTheme } from "../../constants/categories";
import { formatDistance } from "../../utils/distance";
import { getGoogleMapsDirectionsUrl } from "../../utils/maps";

const PRICE_TIER_LABELS = {
  "₹": "Budget",
  "₹₹": "Moderate",
  "₹₹₹": "Treat"
};

function ChevronLeftIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M10 3.5L5.5 8L10 12.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M6 3.5L10.5 8L6 12.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DirectionsPinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M13.5 2.5L7.5 14L6 9L1 7.5L13.5 2.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function SpotDetailCard({
  outlet,
  spotIndex,
  totalSpots,
  prevOutlet,
  nextOutlet,
  onSelectOutlet,
  onBackToList
}) {
  const theme = getCategoryTheme(outlet.category);
  const priceLabel = PRICE_TIER_LABELS[outlet.priceRange] || outlet.priceRange;
  const distanceText = formatDistance(outlet.distanceKm, outlet.distanceReferenceLabel);

  return (
    <div className="spot-detail">
      <div className="spot-detail__header-bar">
        <button
          type="button"
          className="spot-header-back"
          onClick={onBackToList}
          aria-label="Back to shortlist"
        >
          <ChevronLeftIcon />
          <span>All spots</span>
        </button>

        <div className="spot-header-right">
          <span className="spot-header-rank">
            #{spotIndex + 1} of {totalSpots}
          </span>
          <button
            type="button"
            className="spot-header-close"
            onClick={onBackToList}
            aria-label="Close spot details"
          >
            ×
          </button>
        </div>
      </div>

      <div className="spot-detail__body">
        <div className="spot-detail__badges">
          <span className="cream-pill">{outlet.city}</span>
          <span
            className="cream-pill spot-cat-pill"
            style={{ background: theme.badgeBg, color: theme.badgeText }}
          >
            <span
              className="spot-cat-pill__icon"
              dangerouslySetInnerHTML={{
                __html: getCategoryIconSvg(outlet.category, 12)
              }}
            />
            <span>{outlet.category}</span>
          </span>
          {outlet.priceRange && (
            <span className="spot-price-pill">
              {outlet.priceRange} {priceLabel ? `(${priceLabel})` : ""}
            </span>
          )}
        </div>

        <h1 className="spot-detail__title">{outlet.name}</h1>

        <p className="spot-detail__subtitle">
          <span>{outlet.neighborhood}</span>
          {distanceText && <span className="spot-detail__distance">{distanceText}</span>}
        </p>

        <p className="spot-detail__story">{outlet.whyUnderrated}</p>

        <div className="spot-order-callout">
          <span className="spot-order-callout__label">Order this</span>
          <strong className="spot-order-callout__value">{outlet.bestItem}</strong>
        </div>

        <a
          className="spot-detail__directions-btn"
          href={getGoogleMapsDirectionsUrl(outlet)}
          target="_blank"
          rel="noreferrer"
        >
          <DirectionsPinIcon />
          <span>Directions on Google Maps</span>
        </a>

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
          <div className="spot-detail__tags">
            {outlet.tags.map(tag => (
              <span key={tag} className="soft-tag">
                {tag}
              </span>
            ))}
          </div>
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
            <ChevronLeftIcon />
            <span className="footer-nav-btn__label">
              #{prevOutlet?.rank} {prevOutlet?.name}
            </span>
          </button>
          <button
            type="button"
            className="footer-nav-btn footer-nav-btn--right"
            onClick={() => nextOutlet && onSelectOutlet(nextOutlet)}
            disabled={!nextOutlet}
          >
            <span className="footer-nav-btn__label">
              #{nextOutlet?.rank} {nextOutlet?.name}
            </span>
            <ChevronRightIcon />
          </button>
        </div>
      )}
    </div>
  );
}
