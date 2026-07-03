/** Decorative "Indonesia goes global" motif — dotted globe with trade routes. No photos, no emoji. */
export function GlobeRoutesGraphic({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
      <circle cx="100" cy="100" r="72" stroke="white" strokeOpacity="0.35" strokeWidth="1.5" />
      <ellipse cx="100" cy="100" rx="72" ry="30" stroke="white" strokeOpacity="0.28" strokeWidth="1.2" />
      <ellipse cx="100" cy="100" rx="30" ry="72" stroke="white" strokeOpacity="0.28" strokeWidth="1.2" />
      <line x1="28" y1="100" x2="172" y2="100" stroke="white" strokeOpacity="0.28" strokeWidth="1.2" />

      <path
        d="M40 130 Q 90 70 150 60"
        stroke="white"
        strokeOpacity="0.55"
        strokeWidth="1.6"
        strokeDasharray="1 6"
        strokeLinecap="round"
      />
      <path
        d="M60 168 Q 120 150 168 90"
        stroke="white"
        strokeOpacity="0.4"
        strokeWidth="1.6"
        strokeDasharray="1 6"
        strokeLinecap="round"
      />

      <circle cx="40" cy="130" r="4.5" fill="white" fillOpacity="0.9" />
      <circle cx="150" cy="60" r="4" fill="white" fillOpacity="0.7" />
      <circle cx="168" cy="90" r="3.5" fill="white" fillOpacity="0.6" />
      <circle cx="60" cy="168" r="3" fill="white" fillOpacity="0.5" />
    </svg>
  );
}
