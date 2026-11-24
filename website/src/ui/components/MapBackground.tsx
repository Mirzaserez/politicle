/**
 * Decorative world map behind the content. It never highlights answers.
 * Desktop: full-detail map. Mobile: simplified border geometry plus a dimmed overlay.
 * Files are built from Natural Earth into /maps/modern (see maps/README.md).
 * If they are missing, the CSS falls back to a plain navy backdrop.
 */
export function MapBackground() {
  return (
    <div className="map-bg" aria-hidden>
      <picture>
        <source media="(max-width: 640px)" srcSet="/maps/modern/world-mobile.svg" />
        <img src="/maps/modern/world-desktop.svg" alt="" className="map-img" decoding="async" />
      </picture>
      <div className="map-overlay" />
    </div>
  );
}
