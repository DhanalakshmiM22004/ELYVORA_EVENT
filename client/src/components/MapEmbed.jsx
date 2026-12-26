import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// An OpenStreetMap map drawn straight into the page (no iframe), so it always fills its card.
const CITY = { Chennai: [13.0827, 80.2707], Bengaluru: [12.9716, 77.5946], Mumbai: [19.076, 72.8777] };
const found = new Map();                                   // remembers venue positions while the site is open
async function locate(venue, city) {
  const key = `${venue}, ${city}`;
  if (!found.has(key)) {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q=${encodeURIComponent(key)}`);
    if (!r.ok) throw new Error('lookup failed');
    const [hit] = await r.json();
    found.set(key, hit ? [+hit.lat, +hit.lon] : null);
  }
  return found.get(key);
}
const PIN = L.divIcon({ className: '', iconSize: [32, 42], iconAnchor: [16, 42],
  html: '<svg width="32" height="42" viewBox="0 0 32 42"><path d="M16 1C7.700 1 1 7.700 1 16c0 11 15 25 15 25s15-14 15-25C31 7.700 24.300 1 16 1z" fill="#e5443b" stroke="#fff" stroke-width="2"/><circle cx="16" cy="16" r="5.500" fill="#fff"/></svg>' });

export default function MapEmbed({ venue, city }) {
  const box = useRef(null), [exact, setExact] = useState(true);
  useEffect(() => {
    let alive = true;
    const centre = CITY[city] || CITY.Chennai;
    const map = L.map(box.current, { center: centre, zoom: 11, scrollWheelZoom: false });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(box.current);
    setExact(true);
    locate(venue, city)
      .then(at => { if (!alive) return; if (!at) return setExact(false); map.setView(at, 15); L.marker(at, { icon: PIN, title: venue }).addTo(map); })
      .catch(() => alive && setExact(false));
    return () => { alive = false; ro.disconnect(); map.remove(); };
  }, [venue, city]);
  return (<>
    <div ref={box} role="region" aria-label={`Map of ${venue}, ${city}`} className="relative isolate z-0 mt-3 h-56 w-full overflow-hidden rounded-xl bg-black/5 sm:h-64 dark:bg-white/5" />
    {!exact && <p className="mt-2 text-xs text-slate-500 dark:text-mute">The exact spot wasn’t found, so this shows {city}. Use the Google Maps link below.</p>}
  </>);
}
