import { Navigation } from 'lucide-react';

export function directionsUrl(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${Number(lat)},${Number(lng)}`;
}

export default function DirectionsLink({ lat, lng, className = '' }) {
  return (
    <a
      href={directionsUrl(lat, lng)}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center gap-1.5 rounded-lg border border-pine-200 bg-pine-50 px-3 py-1.5 text-sm font-semibold text-pine-800 transition hover:bg-pine-100 ${className}`}
    >
      <Navigation size={15} /> Get directions
    </a>
  );
}
