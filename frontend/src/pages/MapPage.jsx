import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { getListings, photoUrl } from '../api';
import DirectionsLink from '../components/DirectionsLink';
import ListingModal from '../components/ListingModal';
import { useFavorites } from '../lib/favorites';
import { useAuth } from '../auth';
import { promptLogin } from '../lib/authPrompt';
import { MapPinned, BedDouble, ArrowUpDown, Heart, LocateFixed, Maximize, GraduationCap } from '../components/icons';

// SEAIT — South East Asian Institute of Technology, Crossing Rubber, Tupi
// TODO: confirm exact coordinates with owner; currently from public POI data.
const SEAIT = { lat: 6.346647, lng: 124.936373 };

// Tupi, South Cotabato (fallback when geolocation is unavailable)
const TUPI_CENTER = [6.3306, 124.9516];

const GENDER_LABEL = { male: 'Male', female: 'Female', mixed: 'Mixed' };

const pinIcon = (l, highlighted = false) => L.divIcon({
  className: '',
  html: `<div class="price-pin${Number(l.available) > 0 ? '' : ' full'}${highlighted ? ' pin-hi' : ''}">₱${Number(l.price).toLocaleString()}</div>`,
  iconSize: [0, 0],
  zIndexOffset: highlighted ? 1000 : 0,
});

const seaitIcon = L.divIcon({
  className: '',
  html: '<div class="seait-pin"><span>SEAIT</span></div>',
  iconSize: [0, 0],
  zIndexOffset: 500,
});

// Leaflet needs invalidateSize when the flex container finishes laying out,
// otherwise fitBounds computes against a 0-size box and shows the whole world.
function MapSizeFix() {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
    const el = map.getContainer();
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);
    return () => ro.disconnect();
  }, [map]);
  return null;
}

function FitPins({ listings }) {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
    if (listings.length) map.fitBounds(listings.map((l) => [Number(l.lat), Number(l.lng)]), { padding: [60, 60], maxZoom: 16 });
  }, [listings, map]);
  return null;
}

function Recenter({ position }) {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
    if (position) map.setView(position, 15, { animate: true });
  }, [position, map]);
  return null;
}

// Reset map to fit all (filtered) pins or Tupi center
function ResetView({ listings, trigger }) {
  const map = useMap();
  useEffect(() => {
    if (!trigger) return;
    map.invalidateSize();
    if (listings.length) map.fitBounds(listings.map((l) => [Number(l.lat), Number(l.lng)]), { padding: [60, 60], maxZoom: 16 });
    else map.setView(TUPI_CENTER, 14);
  }, [trigger, listings, map]);
  return null;
}

const userIcon = L.divIcon({
  className: '',
  html: '<div class="h-4 w-4 rounded-full border-[3px] border-white bg-sky-500 shadow-lg" style="transform:translate(-50%,-50%)"></div>',
  iconSize: [0, 0],
});

// Great-circle distance in km (haversine)
function distanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

const distToSeait = (l) => distanceKm(Number(l.lat), Number(l.lng), SEAIT.lat, SEAIT.lng);
const fmtKm = (km) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`);

const PRICE_OPTIONS = [
  { value: '', label: 'Any price' },
  { value: '1000', label: '≤ ₱1,000' },
  { value: '2000', label: '≤ ₱2,000' },
  { value: '3000', label: '≤ ₱3,000' },
  { value: '5000', label: '≤ ₱5,000' },
];

const GENDERS = [
  { value: '', label: 'All' },
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'mixed', label: 'Mixed' },
];

const SORTS = [
  { value: 'nearest', label: 'Nearest to SEAIT' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'newest', label: 'Newest' },
];

const chipBase =
  'rounded-full border px-3.5 py-1.5 text-xs font-bold transition';
const chipOff =
  'border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-600 dark:border-slate-700 dark:bg-navy-900 dark:text-slate-300';
const chipOn =
  'border-brand-500 bg-brand-500 text-white shadow-sm';

const selectCls =
  'rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 outline-none transition hover:border-brand-300 focus:border-brand-500 dark:border-slate-700 dark:bg-navy-900 dark:text-slate-200';

const railCard =
  'group relative flex w-full gap-3 rounded-2xl border bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg dark:bg-navy-900';

export default function MapPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [hoverId, setHoverId] = useState(null);
  const [userLoc, setUserLoc] = useState(null);
  const [locating, setLocating] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const { isFavorite, toggle } = useFavorites();
  const { user } = useAuth();

  // filters
  const [maxPrice, setMaxPrice] = useState('');
  const [gender, setGender] = useState('');
  const [openOnly, setOpenOnly] = useState(false);
  const [sort, setSort] = useState('nearest');

  useEffect(() => {
    getListings()
      .then(setListings)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
    locate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const locate = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setUserLoc([pos.coords.latitude, pos.coords.longitude]); setLocating(false); },
      () => setLocating(false) // permission denied or unavailable — stay centered on Tupi
    );
  };

  const filtered = useMemo(() => {
    let rows = listings;
    if (maxPrice) rows = rows.filter((l) => Number(l.price) <= Number(maxPrice));
    if (gender) rows = rows.filter((l) => l.gender_policy === gender);
    if (openOnly) rows = rows.filter((l) => Number(l.available) > 0);
    const sorted = [...rows];
    if (sort === 'price-asc') sorted.sort((a, b) => Number(a.price) - Number(b.price));
    else if (sort === 'newest') sorted.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    else sorted.sort((a, b) => distToSeait(a) - distToSeait(b));
    return sorted;
  }, [listings, maxPrice, gender, openOnly, sort]);

  const hasFilters = maxPrice !== '' || gender !== '' || openOnly;
  const clearFilters = () => { setMaxPrice(''); setGender(''); setOpenOnly(false); };

  const highlight = (id) => (hoverId === id ? ' border-brand-400 ring-2 ring-brand-200 dark:ring-brand-500/30' : ' border-slate-200 dark:border-slate-700');

  return (
    <div className="flex h-[calc(100vh-9rem)] flex-col px-5 pb-4 lg:px-[60px]">
      {/* top bar: filters + count + sort */}
      <div className="flex flex-wrap items-center gap-2 pb-3">
        <select value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className={selectCls} aria-label="Max price">
          {PRICE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <div className="flex overflow-hidden rounded-full border border-slate-200 dark:border-slate-700" role="group" aria-label="Gender">
          {GENDERS.map((g) => (
            <button key={g.value} type="button" onClick={() => setGender(g.value)}
              className={`px-3 py-1.5 text-xs font-bold transition ${gender === g.value ? 'bg-navy-900 text-white dark:bg-white dark:text-navy-900' : 'bg-white text-slate-600 hover:bg-slate-50 dark:bg-navy-900 dark:text-slate-300 dark:hover:bg-navy-800'}`}>
              {g.label}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setOpenOnly((v) => !v)}
          className={`${chipBase} ${openOnly ? chipOn : chipOff}`} aria-pressed={openOnly}>
          Open slots only
        </button>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-sm font-bold text-navy-900 dark:text-white">
            {loading ? '…' : `${filtered.length} ${filtered.length === 1 ? 'room' : 'rooms'}`}
          </span>
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
            <ArrowUpDown size={13} className="text-brand-500" />
            <select value={sort} onChange={(e) => setSort(e.target.value)} className={selectCls} aria-label="Sort listings">
              {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
        </div>
      </div>

      {error && <p className="pb-2 font-semibold text-red-600">{error}</p>}

      {/* split: rail + map (mobile stacks for now; bottom sheet comes next step) */}
      <div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row">
        {/* listing rail */}
        <div className="order-2 min-h-0 flex-1 overflow-y-auto pr-1 lg:order-1 lg:w-[420px] lg:flex-none">
          {loading && (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex animate-pulse gap-3 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-navy-900">
                  <div className="h-16 w-20 shrink-0 rounded-xl bg-slate-200 dark:bg-navy-800" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-3.5 w-3/4 rounded bg-slate-200 dark:bg-navy-800" />
                    <div className="h-3 w-1/3 rounded bg-slate-200 dark:bg-navy-800" />
                    <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-navy-800" />
                  </div>
                </div>
              ))}
            </div>
          )}
          {!loading && filtered.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center dark:border-slate-700 dark:bg-navy-900">
              <MapPinned size={32} className="text-slate-300 dark:text-slate-600" />
              <p className="font-bold text-navy-900 dark:text-white">No rooms match your filters</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">Try widening the price range or clearing the filters.</p>
              {hasFilters && (
                <button type="button" onClick={clearFilters}
                  className="mt-1 rounded-full bg-brand-500 px-5 py-2 text-sm font-bold text-white shadow transition hover:bg-brand-600">
                  Clear filters
                </button>
              )}
            </div>
          )}
          {!loading && filtered.map((l) => (
            <div key={l.id}
              onMouseEnter={() => setHoverId(l.id)}
              onMouseLeave={() => setHoverId((h) => (h === l.id ? null : h))}
              className={`${railCard} mb-3 ${highlight(l.id)}`}>
              <button type="button" onClick={() => setSelectedId(l.id)} className="flex min-w-0 flex-1 gap-3 text-left">
                {l.photo ? (
                  <img src={photoUrl(l.photo)} alt="" className="h-16 w-20 shrink-0 rounded-xl object-cover" loading="lazy" />
                ) : (
                  <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-300 dark:bg-navy-800">
                    <MapPinned size={22} />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-navy-900 group-hover:text-brand-600 dark:text-white">{l.title}</p>
                  <p className="text-sm font-extrabold text-brand-600">₱{Number(l.price).toLocaleString()}<span className="text-xs font-semibold text-slate-400">/mo</span></p>
                  <p className="flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <BedDouble size={12} className="text-brand-500" /> {l.available} of {l.total_slots} slots left · {GENDER_LABEL[l.gender_policy] ?? l.gender_policy}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                    {fmtKm(distToSeait(l))} from SEAIT
                  </p>
                </div>
              </button>
              <button type="button" onClick={() => (user ? toggle(l.id) : promptLogin())} aria-label={isFavorite(l.id) ? 'Remove from favorites' : 'Save to favorites'}
                className="absolute right-2.5 top-2.5 rounded-full bg-white/90 p-1.5 text-slate-400 shadow transition hover:text-brand-500 dark:bg-navy-800/90">
                <Heart size={15} className={isFavorite(l.id) ? 'fill-brand-500 text-brand-500' : ''} />
              </button>
            </div>
          ))}
        </div>

        {/* map */}
        <div className="relative order-1 h-[50vh] min-h-0 flex-1 overflow-hidden rounded-3xl border border-slate-200 shadow-xl lg:order-2 lg:h-auto dark:border-slate-700">
          <MapContainer center={TUPI_CENTER} zoom={14} className="h-full w-full">
            {userLoc ? <Recenter position={userLoc} /> : <FitPins listings={filtered} />}
            <MapSizeFix />
            <ResetView listings={filtered} trigger={resetTick} />
            {userLoc && <Marker position={userLoc} icon={userIcon}><Popup>You are here</Popup></Marker>}
            <Marker position={[SEAIT.lat, SEAIT.lng]} icon={seaitIcon}>
              <Popup><strong>SEAIT</strong><br /><span className="text-xs text-slate-500">South East Asian Institute of Technology</span></Popup>
            </Marker>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {filtered.map((l) => (
              <Marker key={l.id} position={[Number(l.lat), Number(l.lng)]} icon={pinIcon(l, hoverId === l.id)}
                eventHandlers={{
                  mouseover: () => setHoverId(l.id),
                  mouseout: () => setHoverId((h) => (h === l.id ? null : h)),
                }}>
                <Popup>
                  <div className="w-52 text-sm">
                    {l.photo && <img src={photoUrl(l.photo)} alt="" className="mb-1.5 h-24 w-full rounded-lg object-cover" />}
                    <strong className="font-bold text-navy-900 dark:text-white">{l.title}</strong><br />
                    <span className="font-extrabold text-brand-600">₱{Number(l.price).toLocaleString()}</span>/mo
                    <span className="text-slate-500 dark:text-slate-400"> · {l.available} slots left · {GENDER_LABEL[l.gender_policy] ?? l.gender_policy}</span>
                    <div className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {fmtKm(distToSeait(l))} from SEAIT
                    </div>
                    <div className="mt-1.5 flex flex-col gap-1">
                      <button type="button" onClick={() => setSelectedId(l.id)} className="font-bold text-brand-600 underline">View details</button>
                      <DirectionsLink lat={l.lat} lng={l.lng} title={l.title} className="!justify-center !text-xs" />
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* map controls */}
          <div className="absolute right-3 top-3 z-[1000] flex flex-col gap-2">
            <button type="button" onClick={locate} disabled={locating} title="Use my location"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-navy-800 shadow-lg backdrop-blur transition hover:bg-white disabled:opacity-50 dark:border-slate-600 dark:bg-navy-900/95 dark:text-white">
              <LocateFixed size={18} className={locating ? 'animate-pulse' : ''} />
            </button>
            <button type="button" onClick={() => setResetTick((t) => t + 1)} title="Reset view"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-navy-800 shadow-lg backdrop-blur transition hover:bg-white dark:border-slate-600 dark:bg-navy-900/95 dark:text-white">
              <Maximize size={18} />
            </button>
          </div>

          {/* legend */}
          <div className="absolute bottom-3 left-3 z-[1000] rounded-2xl border border-slate-200 bg-white/95 px-3.5 py-2.5 shadow-lg backdrop-blur dark:border-slate-700 dark:bg-navy-900/95">
            <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <GraduationCap size={12} className="text-navy-700 dark:text-navy-200" /> SEAIT
            </p>
            <div className="space-y-1">
              <p className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-white bg-brand-500 shadow" /> Slots open
              </p>
              <p className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-white bg-slate-500 shadow" /> Fully booked
              </p>
            </div>
          </div>
        </div>
      </div>
      {selectedId && <ListingModal listingId={selectedId} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
