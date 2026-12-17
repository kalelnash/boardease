import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { getListings, photoUrl } from '../api';
import DirectionsLink from '../components/DirectionsLink';
import Reveal from '../components/Reveal';
import { MapPinned, BedDouble } from 'lucide-react';

const pinIcon = L.divIcon({
  className: '',
  html: '<div style="font-size:30px;line-height:1;transform:translate(-50%,-92%);filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))">📍</div>',
  iconSize: [30, 30],
  iconAnchor: [15, 27],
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
      <Reveal>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-coral-600">Explore</p>
        <h1 className="font-display mt-1 text-4xl font-extrabold tracking-tight text-lagoon-950">Every verified home, on one map</h1>
        <p className="mt-1 text-sm font-medium text-stone-500">Tap a pin for details, or browse the list.</p>
      </Reveal>
      {error && <p className="mt-3 font-semibold text-red-600">{error}</p>}
      <div className="mt-5 grid gap-4 lg:grid-cols-[320px_1fr]">
        {/* listing rail */}
        <Reveal className="order-2 lg:order-1">
          <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
            {listings.length === 0 && !error && (
              <p className="rounded-2xl border border-dashed border-lagoon-300 bg-cream/60 p-6 text-center text-sm font-medium text-stone-500">
                Loading homes…
              </p>
            )}
            {listings.map((l) => (
              <Link
                key={l.id}
                to={`/listing/${l.id}`}
                className="group flex gap-3 rounded-2xl border border-lagoon-100 bg-cream p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-lagoon-300 hover:shadow-md"
              >
                {l.photo ? (
                  <img src={photoUrl(l.photo)} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" loading="lazy" />
                ) : (
                  <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-lagoon-100 text-lagoon-400">
                    <MapPinned size={22} />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate font-display font-bold text-lagoon-950 group-hover:text-lagoon-700">{l.title}</p>
                  <p className="text-sm font-extrabold text-lagoon-700">₱{Number(l.price).toLocaleString()}<span className="text-xs font-bold text-stone-400">/mo</span></p>
                  <p className="flex items-center gap-1 text-xs font-semibold text-stone-500">
                    <BedDouble size={12} className="text-lagoon-500" /> {l.available} of {l.total_slots} slots left
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </Reveal>
        {/* map */}
        <Reveal delay={100} className="order-1 lg:order-2">
          <div className="h-[55vh] overflow-hidden rounded-3xl border-2 border-lagoon-100 shadow-lg lg:h-[70vh]">
            <MapContainer center={CENTER} zoom={14} className="h-full w-full">
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {listings.map((l) => (
                <Marker key={l.id} position={[Number(l.lat), Number(l.lng)]} icon={pinIcon}>
                  <Popup>
                    <div className="w-44 text-sm">
                      {l.photo && <img src={photoUrl(l.photo)} alt="" className="mb-1.5 h-20 w-full rounded-lg object-cover" />}
                      <strong className="font-bold text-lagoon-950">{l.title}</strong><br />
                      ₱{Number(l.price).toLocaleString()}/mo · {l.available} slots left
                      <div className="mt-1.5 flex flex-col gap-1">
                        <Link to={`/listing/${l.id}`} className="font-bold text-lagoon-700 underline">View details</Link>
                        <DirectionsLink lat={l.lat} lng={l.lng} title={l.title} className="!justify-center !text-xs" />
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
