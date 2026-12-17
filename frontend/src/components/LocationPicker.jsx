import { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { MapPin } from 'lucide-react';

// Tupi, South Cotabato
const CENTER = [6.3306, 124.9516];

const pinIcon = L.divIcon({
  className: '',
  html: '<div style="font-size:30px;line-height:1;transform:translate(-50%,-90%);filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))">📍</div>',
  iconSize: [30, 30],
  iconAnchor: [15, 28],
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

  const pick = ([la, ln]) => {
    setCenter([la, ln]);
    onChange(la, ln);
  };

  return (
    <div>
      <div className="relative h-56 w-full overflow-hidden rounded-lg border border-stone-300">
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
            <span className="flex items-center gap-1.5 rounded-full bg-pine-950/85 px-3 py-1.5 text-xs font-medium text-white shadow">
              <MapPin size={13} className="text-honey-400" /> Click the map to drop a pin
            </span>
          </div>
        )}
      </div>
      <p className="mt-1.5 text-xs text-stone-500">
        {hasPoint
          ? `📍 ${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)} — click the map to move the pin`
          : 'Zoom in close to your boarding house, then click where it is.'}
      </p>
    </div>
  );
}
