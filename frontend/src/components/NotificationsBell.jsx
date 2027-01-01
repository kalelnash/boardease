import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth, roleHome } from '../auth';
import { Bell } from './icons';

function timeAgo(iso) {
  const then = new Date(String(iso).replace(' ', 'T')).getTime();
  const diff = Date.now() - then;
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function NotificationsBell({ onHero }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [data, setData] = useState({ unread: 0, items: [] });
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  const load = () => {
    api('notifications.php')
      .then((d) => setData({ unread: d.unread ?? 0, items: d.items ?? [] }))
      .catch(() => {});
  };

  useEffect(() => {
    if (!user) return;
    load();
    // Near-real-time: poll every 30s + refresh when the tab becomes visible again
    const t = setInterval(load, 30000);
    const onVis = () => { if (!document.hidden) load(); };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [user, pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) return null;

  const markAll = async () => {
    api('notifications.php', { method: 'POST', body: { all: true } }).catch(() => {});
    setData((d) => ({ unread: 0, items: d.items.map((i) => ({ ...i, is_read: 1 })) }));
  };

  // Opening the bell counts as "seen" — mark everything read automatically.
  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && data.unread > 0) markAll();
  };

  const openItem = (n) => {
    setOpen(false);
    navigate(roleHome(user.role));
  };

  return (
    <div ref={boxRef} className="relative">
      <button
        onClick={toggle}
        aria-label={`Notifications${data.unread ? ` (${data.unread} unread)` : ''}`}
        aria-expanded={open}
        className={`relative flex h-10 w-10 items-center justify-center rounded-full transition ${
          onHero
            ? 'border border-white/40 text-white hover:bg-white/10'
            : 'border border-slate-300 text-navy-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
        }`}
      >
        <Bell size={17} weight={data.unread ? 'fill' : 'duotone'} />
        {data.unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-navy-950">
            {data.unread > 9 ? '9+' : data.unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-navy-900">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <p className="text-sm font-extrabold text-navy-900 dark:text-white">Notifications</p>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {data.items.length === 0 && (
              <p className="px-4 py-8 text-center text-sm font-medium text-slate-400">No notifications yet.</p>
            )}
            {data.items.map((n) => (
              <button
                key={n.id}
                onClick={() => openItem(n)}
                className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60 ${n.is_read ? 'opacity-60' : ''}`}
              >
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.is_read ? 'bg-slate-300 dark:bg-slate-600' : 'bg-brand-500'}`} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold leading-snug text-navy-900 dark:text-slate-100">{n.message}</span>
                  <span className="mt-0.5 block text-[11px] font-medium text-slate-400">{timeAgo(n.created_at)}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
