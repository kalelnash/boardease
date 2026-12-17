import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { getListings, photoUrl } from '../api';
import DirectionsLink from '../components/DirectionsLink';
import Reveal from '../components/Reveal';
import { MapPinned, BedDouble, BadgeCheck, Navigation } from 'lucide-react';

const pinIcon = (l) => L.divIcon({
  className: '',
  html: `<div class="price-pin${Number(l.available) > 0 ? '' : ' full'}">₱${Number(l.price).toLocaleString()}</div>`,
  iconSize: [0, 0],
});

function FitPins({ listings }) {
  const map = useMap();
  useEffect(() => {
    if (listings.length) map.fitBounds(listings.map((l) => [Number(l.lat), Number(l.lng)]), { padding: [60, 60], maxZoom: 16 });
  }, [listings, map]);
  return null;
}

// Tupi, South Cotabato
const CENTER = [6.3306, 124.9516];

const railCard =
  'group flex gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg dark:border-slate-700 dark:bg-navy-900';

export default function MapPage() {
  const [listings, setListings] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    getListings().then(setListings).catch((e) => setError(e.message));
  }, []);

  const totalSlots = listings.reduce((sum, l) => sum + Number(l.available ?? 0), 0);

  return (
    <div className="px-5 pb-16 pt-8 lg:px-[60px]">
      <Reveal>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-500">Explore</p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-4xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-5xl">
            Homes near <span className="text-brand-500">you</span>, mapped
          </h1>
          <p className="max-w-sm text-sm font-medium text-slate-500 dark:text-slate-400">
            Every pin is a verified boarding house. Tap a pin for a quick look, or open the full listing for photos, directions and reservation.
          </p>
        </div>
        {listings.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-3">
            <span className="flex items-center gap-1.5 rounded-full bg-navy-50 px-4 py-1.5 text-sm font-semibold text-navy-700 dark:bg-navy-800 dark:text-navy-200">
              <BadgeCheck size={15} className="text-brand-500" /> {listings.length} verified {listings.length === 1 ? 'home' : 'homes'}
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-navy-50 px-4 py-1.5 text-sm font-semibold text-navy-700 dark:bg-navy-800 dark:text-navy-200">
              <BedDouble size={15} className="text-brand-500" /> {totalSlots} open slots
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-navy-50 px-4 py-1.5 text-sm font-semibold text-navy-700 dark:bg-navy-800 dark:text-navy-200">
              <Navigation size={15} className="text-brand-500" /> Centered on Tupi, South Cotabato
            </span>
          </div>
        )}
      </Reveal>
      {error && <p className="mt-3 font-semibold text-red-600">{error}</p>}
      <div className="mt-6 grid gap-5 lg:grid-cols-[340px_1fr]">
        {/* map */}
        <Reveal className="order-1 lg:order-2">
          <div className="h-[55vh] overflow-hidden rounded-3xl border border-slate-200 shadow-xl lg:h-[70vh] dark:border-slate-700">
            <MapContainer center={CENTER} zoom={14} className="h-full w-full">
              <FitPins listings={listings} />
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {listings.map((l) => (
                <Marker key={l.id} position={[Number(l.lat), Number(l.lng)]} icon={pinIcon(l)}>
                  <Popup>
                    <div className="w-48 text-sm">
                      {l.photo && <img src={photoUrl(l.photo)} alt="" className="mb-1.5 h-20 w-full rounded-lg object-cover" />}
                      <strong className="font-bold text-navy-900 dark:text-white">{l.title}</strong><br />
                      <span className="font-extrabold text-brand-600">₱{Number(l.price).toLocaleString()}</span>/mo · {l.available} slots left
                      <div className="mt-1.5 flex flex-col gap-1">
                        <Link to={`/listing/${l.id}`} className="font-bold text-brand-600 underline">View details</Link>
                        <DirectionsLink lat={l.lat} lng={l.lng} title={l.title} className="!justify-center !text-xs" />
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </Reveal>
        {/* listing rail */}
        <Reveal delay={100} className="order-2 lg:order-1">
          <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
            {listings.length === 0 && !error && (
              <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm font-medium text-slate-500 dark:border-slate-700 dark:bg-navy-900">
                Loading homes…
              </p>
            )}
            {listings.map((l) => (
              <Link key={l.id} to={`/listing/${l.id}`} className={railCard}>
                {l.photo ? (
                  <img src={photoUrl(l.photo)} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" loading="lazy" />
                ) : (
                  <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-300 dark:bg-navy-800">
                    <MapPinned size={22} />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate font-bold text-navy-900 group-hover:text-brand-600 dark:text-white">{l.title}</p>
                  <p className="text-sm font-extrabold text-brand-600">₱{Number(l.price).toLocaleString()}<span className="text-xs font-semibold text-slate-400">/mo</span></p>
                  <p className="flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <BedDouble size={12} className="text-brand-500" /> {l.available} of {l.total_slots} slots left
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </div>
  );
}
