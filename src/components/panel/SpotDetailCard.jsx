import { useEffect, useRef, useState } from "react";

import { normalizeCityName } from "../../utils/city";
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
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareWrapRef = useRef(null);
  const shareTriggerRef = useRef(null);
  const shareMenuRef = useRef(null);

  const priceLabel = PRICE_TIER_META[outlet.priceRange] || "Moderate";
  const distanceText = formatDistance(outlet.distanceKm, outlet.distanceReferenceLabel);

  const citySlug = normalizeCityName(outlet.city);
  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/${encodeURIComponent(citySlug)}/${encodeURIComponent(
          outlet.id
        )}`
      : `/${citySlug}/${outlet.id}`;

  const shareText = `${outlet.name} (${outlet.neighborhood}, ${outlet.city}) — Best order: ${outlet.bestItem}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `${shareText}\n${shareUrl}`
  )}`;
  const xShareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(shareUrl)}`;

  useEffect(() => {
    if (!isShareOpen) {
      return undefined;
    }

    const focusTimer = window.requestAnimationFrame(() => {
      const firstItem = shareMenuRef.current?.querySelector('[role="menuitem"]');
      firstItem?.focus();
    });

    function handleOutsideOrEsc(event) {
      if (event.type === "keydown") {
        if (event.key === "Escape") {
          setIsShareOpen(false);
          shareTriggerRef.current?.focus();
          return;
        }
        if (
          (event.key === "ArrowDown" || event.key === "ArrowUp") &&
          shareMenuRef.current
        ) {
          const items = Array.from(
            shareMenuRef.current.querySelectorAll('[role="menuitem"]')
          );
          if (!items.length) return;
          event.preventDefault();
          const currentIndex = items.indexOf(document.activeElement);
          const nextIndex =
            event.key === "ArrowDown"
              ? (currentIndex + 1) % items.length
              : (currentIndex - 1 + items.length) % items.length;
          items[nextIndex].focus();
        }
        return;
      }
      if (
        event.type === "pointerdown" &&
        shareWrapRef.current &&
        !shareWrapRef.current.contains(event.target)
      ) {
        setIsShareOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideOrEsc);
    window.addEventListener("keydown", handleOutsideOrEsc);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      document.removeEventListener("pointerdown", handleOutsideOrEsc);
      window.removeEventListener("keydown", handleOutsideOrEsc);
    };
  }, [isShareOpen]);

  function handleShareClick() {
    setIsShareOpen(prev => !prev);
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
        setIsShareOpen(false);
      }, 1100);
    } catch {
      // Ignore clipboard failures in restricted environments.
    }
  }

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

        <div className="spot-actions-row">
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

          <div ref={shareWrapRef} className="spot-share-wrap">
            <button
              ref={shareTriggerRef}
              type="button"
              className={`spot-share-trigger ${isShareOpen ? "spot-share-trigger--active" : ""}`}
              onClick={handleShareClick}
              aria-label="Share spot"
              aria-haspopup="menu"
              aria-expanded={isShareOpen}
              aria-controls="spot-share-menu"
              title="Share"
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
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
                <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
              </svg>
            </button>

            {isShareOpen && (
              <div
                ref={shareMenuRef}
                id="spot-share-menu"
                className="spot-share-menu"
                role="menu"
                aria-label="Share options"
              >
                <a
                  href={xShareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="spot-share-menu__item"
                  role="menuitem"
                  onClick={() => setIsShareOpen(false)}
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
                  </svg>
                  <span>Tweet</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="spot-share-menu__item"
                  role="menuitem"
                  onClick={() => setIsShareOpen(false)}
                >
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                    <path d="M12.04 2a9.93 9.93 0 0 0-8.46 15.16L2 22l4.98-1.53A9.94 9.94 0 1 0 12.04 2Zm5.8 14.07c-.24.68-1.41 1.3-1.95 1.38-.52.08-1.18.11-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.05-2.52.28-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.53.25.61.85 2.1.92 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.53-.15.15-.3.32-.13.62.18.3.78 1.29 1.67 2.09 1.15 1.03 2.12 1.35 2.42 1.5.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.77.84 2.07.99.3.15.5.22.58.35.08.13.08.73-.17 1.4Z" />
                  </svg>
                  <span>WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="spot-share-menu__item"
                  role="menuitem"
                >
                  {copied ? (
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                    </svg>
                  )}
                  <span>{copied ? "Copied!" : "Copy link"}</span>
                </button>
              </div>
            )}
          </div>
        </div>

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
          >
            ← #{prevOutlet?.rank} {prevOutlet?.name}
          </button>
          <button
            type="button"
            className="footer-nav-btn footer-nav-btn--right"
            onClick={() => nextOutlet && onSelectOutlet(nextOutlet)}
          >
            #{nextOutlet?.rank} {nextOutlet?.name} →
          </button>
        </div>
      )}
    </div>
  );
}
