export function OnSpotMark({ size = 28, monochrome = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="onspot-mark"
    >
      <path
        d="M32 6C19.85 6 10 15.85 10 28c0 14.84 17.8 29.68 20.32 31.7a2.8 2.8 0 0 0 3.36 0C36.2 57.68 54 42.84 54 28 54 15.85 44.15 6 32 6Z"
        fill={monochrome ? "var(--ink)" : "var(--accent)"}
      />
      <circle
        cx="32"
        cy="27.5"
        r="7.5"
        fill={monochrome ? "var(--paper)" : "var(--on-accent)"}
      />
    </svg>
  );
}

export default function OnSpotLogo({ compact = false, monochrome = false }) {
  return (
    <div className={`onspot-logo ${compact ? "onspot-logo--compact" : ""}`}>
      <OnSpotMark size={compact ? 24 : 28} monochrome={monochrome} />
      <span className="onspot-logo__name">OnSpot</span>
    </div>
  );
}
