import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import { toast } from './toast';

// Favorites: server-backed for logged-in users, localStorage for guests.
const KEY = 'tupistay-favorites';
const listeners = new Set();
let cache = null;

function readLocal() {
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY)) || []; } catch { cache = []; }
  return cache;
}
function writeLocal(ids) {
  cache = ids;
  localStorage.setItem(KEY, JSON.stringify(ids));
  listeners.forEach((fn) => fn());
}
function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
const EMPTY = [];

export function useFavorites() {
  const { user } = useAuth();
  const localIds = useSyncExternalStore(subscribe, readLocal, () => EMPTY);
  const [serverIds, setServerIds] = useState(null);

  useEffect(() => {
    if (!user) { setServerIds(null); return; }
    let cancelled = false;
    api('favorites.php')
      .then((ids) => { if (!cancelled) setServerIds(Array.isArray(ids) ? ids.map(Number) : []); })
      .catch(() => { if (!cancelled) setServerIds([]); });
    return () => { cancelled = true; };
  }, [user]);

  const ids = user ? (serverIds ?? []) : localIds;

  const toggle = useCallback(async (id) => {
    id = Number(id);
    if (user) {
      const cur = serverIds ?? [];
      const adding = !cur.includes(id);
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      setServerIds(next);
      try {
        await api('favorites.php', { method: 'POST', body: { listing_id: id, favorite: adding } });
        toast.success(adding ? 'Added to favorites' : 'Removed from favorites');
      } catch {
        setServerIds(cur);
        toast.error('Favorite failed');
      }
      return;
    }
    const cur = readLocal();
    const adding = !cur.includes(id);
    try {
      writeLocal(adding ? [...cur, id] : cur.filter((x) => x !== id));
      toast.success(adding ? 'Added to favorites' : 'Removed from favorites');
    } catch {
      toast.error('Favorite failed');
    }
  }, [user, serverIds]);

  return { favorites: ids, isFavorite: (id) => ids.includes(Number(id)), toggle };
}

export function timeAgo(dateStr) {
  const then = new Date(String(dateStr).replace(' ', 'T')).getTime();
  if (Number.isNaN(then)) return '';
  const s = Math.max(0, Math.floor((Date.now() - then) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} minute${m === 1 ? '' : 's'} ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'} ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} day${d === 1 ? '' : 's'} ago`;
  return new Date(then).toLocaleDateString();
}
