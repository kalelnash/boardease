import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { getListings, photoUrl } from '../api';
import DirectionsLink from '../components/DirectionsLink';

const pinIcon = L.divIcon({
  className: '',
  html: '<div style="font-size:26px;line-height:1;transform:translate(-50%,-90%)">🏠</div>',
  iconSize: [26, 26],
  iconAnchor: [13, 24],
});

// Tupi, South Cotabato
const CENTER = [6.3306, 124.9516];

export default function MapPage() {
  const [listings, setListings] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    getListings().then(setListings).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="py-6">
      <h1 className="font-display mb-1 text-3xl font-semibold text-pine-950">Boarding houses near you</h1>
      <p className="mb-4 text-sm text-stone-500">Every pin is an admin-verified listing in Tupi.</p>
      {error && <p className="text-red-600">{error}</p>}
      <div className="h-[70vh] w-full overflow-hidden rounded-xl border border-slate-200">
        <MapContainer center={CENTER} zoom={14} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {listings.map((l) => (
            <Marker key={l.id} position={[Number(l.lat), Number(l.lng)]} icon={pinIcon}>
              <Popup>
                <div className="text-sm">
                  {l.photo && <img src={photoUrl(l.photo)} alt="" className="mb-1 h-20 w-full rounded object-cover" />}
                  <strong>{l.title}</strong><br />
                  ₱{Number(l.price).toLocaleString()}/mo · {l.available} slots left
                  <div className="mt-1 flex items-center gap-3">
                    <Link to={`/listing/${l.id}`} className="font-semibold text-pine-700 underline">View details</Link>
                    <DirectionsLink lat={l.lat} lng={l.lng} className="!px-2 !py-0.5 !text-xs" />
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
