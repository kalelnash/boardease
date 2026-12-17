import { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, LocateFixed } from 'lucide-react';

// Tupi, South Cotabato
const CENTER = [6.3306, 124.9516];

const pinIcon = L.divIcon({
  className: '',
  html: '<div style="font-size:34px;line-height:1;transform:translate(-50%,-92%);filter:drop-shadow(0 3px 4px rgba(0,0,0,.4))">📍</div>',
  iconSize: [34, 34],
  iconAnchor: [17, 31],
});

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

export default function LocationPicker({ lat, lng, onChange }) {
  const hasPoint = lat !== '' && lat !== null && lat !== undefined && lng !== '' && lng !== null && lng !== undefined;
  const position = hasPoint ? [Number(lat), Number(lng)] : null;
  const [center, setCenter] = useState(position ?? CENTER);
  const [geoError, setGeoError] = useState('');

  const pick = ([la, ln]) => {
    setCenter([la, ln]);
    onChange(la, ln);
  };

  const useMyLocation = () => {
    setGeoError('');
    if (!navigator.geolocation) {
      setGeoError('Location is not supported by this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => pick([pos.coords.latitude, pos.coords.longitude]),
      () => setGeoError('Could not get your location — check permissions, or just click the map.'),
      { timeout: 8000 }
    );
  };

  return (
    <div>
      <div className="relative h-64 w-full overflow-hidden rounded-2xl border-2 border-lagoon-200">
        <MapContainer center={center} zoom={hasPoint ? 16 : 14} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={pick} />
          {position && <Marker position={position} icon={pinIcon} />}
        </MapContainer>
        {!hasPoint && (
          <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center">
            <span className="flex items-center gap-1.5 rounded-full bg-lagoon-950/85 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg">
              <MapPin size={13} className="text-coral-400" /> Tap the map to drop your pin
            </span>
          </div>
        )}
        <button
          type="button"
          onClick={useMyLocation}
          className="absolute bottom-3 right-3 z-[1000] flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-lagoon-800 shadow-md hover:bg-white"
        >
          <LocateFixed size={14} className="text-lagoon-600" /> Use my location
        </button>
      </div>
      <p className="mt-1.5 text-xs text-stone-500">
        {hasPoint
          ? `${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)} — tap the map or "Use my location" to adjust`
          : 'Zoom in close to your boarding house, then tap where it is.'}
      </p>
      {geoError && <p className="mt-1 text-xs text-red-600">{geoError}</p>}
    </div>
  );
}
