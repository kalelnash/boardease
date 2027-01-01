import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, invalidateListings, photoUrl } from '../api';
import { useAuth } from '../auth';
import { useConfirm } from '../components/ConfirmDialog';
import ThemeToggle from '../components/ThemeToggle';
import NotificationsBell from '../components/NotificationsBell';
import ListingModal from '../components/ListingModal';
import { toast } from '../lib/toast';
import {
  Loader2, BadgeCheck, Clock, Users, LogOut, Menu, X, Eye, Check,
  KeyRound, Home, ExternalLink,
} from '../components/icons';

const STATUS_STYLE = {
  pending: 'bg-brand-50 text-brand-700 ring-1 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30',
  verified: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30',
  rejected: 'bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30',
};

const GENDER = { male: 'Male only', female: 'Female only', mixed: 'Mixed' };

const ROLE_STYLE = {
  student: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/30',
  owner: 'bg-brand-50 text-brand-700 ring-1 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30',
  admin: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:ring-violet-500/30',
};

const TABS = [
  { id: 'pending', label: 'Pending review', icon: BadgeCheck },
  { id: 'stale', label: 'Stale listings', icon: Clock },
  { id: 'users', label: 'Users', icon: Users },
];

const TAB_META = {
  pending: { title: 'Pending review', sub: 'Listings waiting for your approval before they go live.' },
  stale: { title: 'Stale listings', sub: 'Homes that have not been updated in 14+ days.' },
  users: { title: 'Users', sub: 'Manage accounts, roles, and passwords.' },
};

function daysAgo(dateStr) {
  const then = new Date(String(dateStr).replace(' ', 'T')).getTime();
  return Math.max(0, Math.floor((Date.now() - then) / 86400000));
}

function ListingThumb({ photo, compact }) {
  if (photo) {
    return <img src={photoUrl(photo)} alt="" className={`${compact ? 'h-16 w-20' : 'h-24 w-28 sm:h-28 sm:w-36'} shrink-0 rounded-xl object-cover`} />;
  }
  return (
    <div className={`${compact ? 'h-16 w-20' : 'h-24 w-28 sm:h-28 sm:w-36'} flex shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-300 dark:bg-slate-800 dark:text-slate-600`}>
      <Home size={compact ? 22 : 30} />
    </div>
  );
}

export default function Admin() {
  const { user: me, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('pending');
  const [pending, setPending] = useState(null);
  const [stale, setStale] = useState(null);
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [resetFor, setResetFor] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [roleBusy, setRoleBusy] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const [previewId, setPreviewId] = useState(null);
  const { confirm, dialog } = useConfirm();

  const load = useCallback(() => {
    api('admin/pending.php').then(setPending).catch((e) => setError(e.message));
    api('admin/stale.php').then(setStale).catch((e) => setError(e.message));
    api('admin/users.php').then(setUsers).catch((e) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  // Drawer: Esc closes
  useEffect(() => {
    if (!drawer) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setDrawer(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer]);

  const doLogout = async () => {
    setDrawer(false);
    if (!(await confirm('Log out of your TupiStay account?'))) return;
    try {
      await logout();
      toast.success('Logged out');
      navigate('/');
    } catch {
      toast.error('Logout failed');
    }
  };

  const changeRole = async (u, role) => {
    if (role === u.role) return;
    const ok = await confirm(`Change ${u.name}'s role to ${role}?`);
    if (!ok) { load(); return; }
    setRoleBusy(u.id);
    try {
      await api('admin/user_update.php', { method: 'POST', body: { user_id: u.id, role } });
      toast.success('Role updated');
      load();
    } catch (e) {
      toast.error(e.message || 'Update failed');
      load();
    } finally {
      setRoleBusy(null);
    }
  };

  const resetPassword = async (u) => {
    if (newPassword.trim().length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    const ok = await confirm(`Reset ${u.name}'s password to the new one you typed?`);
    if (!ok) return;
    setBusyId(u.id);
    try {
      await api('admin/user_update.php', { method: 'POST', body: { user_id: u.id, password: newPassword.trim() } });
      toast.success(`Password reset for ${u.name} — share it with them securely`);
      setResetFor(null);
      setNewPassword('');
    } catch (e) {
      toast.error(e.message || 'Reset failed');
    } finally {
      setBusyId(null);
    }
  };

  const decide = async (id, action) => {
    const isVerify = action === 'verify';
    const msg = isVerify
      ? 'Verify this listing? It will become publicly visible.'
      : 'Reject this listing? The owner will see it as rejected.';
    const ok = isVerify
      ? await confirm(msg)
      : await confirm(msg, { tone: 'danger' });
    if (!ok) return;
    setBusyId(id);
    try {
      await api(`admin/${action}.php`, { method: 'POST', body: { listing_id: id } });
      toast.success(isVerify ? 'Listing verified' : 'Listing rejected');
      invalidateListings();
      load();
    } catch (e) {
      toast.error(e.message || 'Action failed');
    } finally {
      setBusyId(null);
    }
  };

  const navButtons = (close) =>
    TABS.map(({ id, label, icon: Icon }) => {
      const active = tab === id;
      return (
        <button
          key={id}
          onClick={() => { setTab(id); close?.(); }}
          className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition ${
            active ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Icon size={19} weight={active ? 'fill' : 'duotone'} className={active ? 'text-brand-400' : 'text-slate-500 group-hover:text-brand-300'} />
          {label}
        </button>
      );
    });

  const sidebarFooter = (
    <div className="border-t border-white/10 p-4">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-extrabold text-white">
          {me?.name?.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-white">{me?.name}</p>
          <p className="truncate text-[11px] font-semibold text-slate-400">{me?.email}</p>
        </div>
      </div>
      <button
        onClick={doLogout}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-bold text-slate-300 transition hover:border-red-400/60 hover:bg-red-500/10 hover:text-red-400"
      >
        <LogOut size={16} /> Log out
      </button>
    </div>
  );

  const logo = (
    <Link to="/" className="flex items-center gap-2.5">
      <img src="/tupistay_kubo.png" alt="TupiStay logo" className="h-10 w-10 rounded-full object-cover" />
      <span className="font-display text-xl font-extrabold tracking-tight text-white">TupiStay</span>
    </Link>
  );

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-navy-950 md:flex">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-navy-950 lg:w-64 md:flex">
        <div className="px-5 pb-6 pt-6">{logo}</div>
        <div className="flex-1 space-y-1 px-3 pb-4">{navButtons()}</div>
        {sidebarFooter}
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-navy-950 md:hidden">
        <Link to="/" className="flex items-center gap-2">
          <img src="/tupistay_kubo.png" alt="TupiStay logo" className="h-9 w-9 rounded-full object-cover" />
          <span className="font-display text-lg font-extrabold tracking-tight text-navy-900 dark:text-white">TupiStay</span>
        </Link>
        <div className="flex items-center gap-2">
          <NotificationsBell />
          <button
            onClick={doLogout}
            aria-label="Log out"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 text-navy-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <LogOut size={17} />
          </button>
          <button
            onClick={() => setDrawer(true)}
            aria-label="Open menu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 text-navy-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Menu size={20} />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 max-w-[85vw] flex-col bg-navy-950 shadow-2xl">
            <div className="flex items-center justify-between px-5 pb-4 pt-5">
              {logo}
              <button
                onClick={() => setDrawer(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 space-y-1 px-3 pb-4">{navButtons(() => setDrawer(false))}</div>
            <div className="border-t border-white/10 p-4">
              <div className="mb-3 flex items-center justify-between rounded-xl bg-white/5 px-4 py-2.5">
                <span className="text-sm font-semibold text-slate-200">Appearance</span>
                <ThemeToggle onHero />
              </div>
              {sidebarFooter}
            </div>
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 md:pl-60 lg:pl-64">
        <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-3xl">
                {TAB_META[tab].title}
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">{TAB_META[tab].sub}</p>
            </div>
            <div className="hidden items-center gap-2 md:flex">
              <NotificationsBell />
              <ThemeToggle />
            </div>
          </div>

          {error && (
            <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
              {error}
            </p>
          )}

          {/* Pending review */}
          {tab === 'pending' && (
            <section>
              {pending !== null && pending.length > 0 && (
                <p className="mb-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                  You have <span className="font-extrabold text-brand-500">{pending.length}</span> listing{pending.length === 1 ? '' : 's'} waiting for review.
                </p>
              )}
              {pending === null && (
                <p className="flex items-center justify-center gap-2 py-16 text-slate-500"><Loader2 size={18} className="animate-spin" /> Loading…</p>
              )}
              {pending !== null && pending.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center dark:border-slate-700 dark:bg-navy-900">
                  <BadgeCheck size={36} className="mx-auto mb-3 text-emerald-500" />
                  <p className="font-bold text-navy-900 dark:text-white">All caught up</p>
                  <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">Nothing is waiting for review right now.</p>
                </div>
              )}
              <div className="space-y-3">
                {(pending ?? []).map((l) => (
                  <div key={l.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-navy-900 sm:flex-row sm:items-center">
                    <ListingThumb photo={l.photo} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-extrabold text-navy-900 dark:text-white">{l.title}</p>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${STATUS_STYLE.pending}`}>pending</span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                        <span className="font-extrabold text-brand-600">₱{Number(l.price).toLocaleString()}</span>/mo
                        {' · '}{GENDER[l.gender_policy] ?? l.gender_policy}
                        {' · '}{l.total_slots - l.occupied}/{l.total_slots} slots free
                        {l.room_type && ` · ${l.room_type === 'solo' ? 'Solo' : 'Shared'}`}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-slate-400">by {l.owner_name} ({l.owner_email})</p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button onClick={() => setPreviewId(l.id)}
                        className="flex items-center gap-1.5 rounded-lg border-2 border-slate-200 px-4 py-2 text-sm font-bold text-navy-700 transition hover:border-navy-300 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
                        <Eye size={14} /> Preview
                      </button>
                      <button onClick={() => decide(l.id, 'reject')} disabled={busyId === l.id}
                        className="flex items-center gap-1.5 rounded-lg border-2 border-red-200 bg-white px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50 active:scale-95 disabled:opacity-60 dark:border-red-500/40 dark:bg-navy-900 dark:text-red-400 dark:hover:bg-red-500/10">
                        {busyId === l.id ? <Loader2 size={14} className="animate-spin" /> : <X size={15} />} Reject
                      </button>
                      <button onClick={() => decide(l.id, 'verify')} disabled={busyId === l.id}
                        className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95 disabled:opacity-60">
                        {busyId === l.id ? <Loader2 size={14} className="animate-spin" /> : <Check size={15} />} Verify
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Stale listings */}
          {tab === 'stale' && (
            <section>
              {stale === null && (
                <p className="flex items-center justify-center gap-2 py-16 text-slate-500"><Loader2 size={18} className="animate-spin" /> Loading…</p>
              )}
              {stale !== null && stale.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center dark:border-slate-700 dark:bg-navy-900">
                  <Clock size={36} className="mx-auto mb-3 text-slate-400" />
                  <p className="font-bold text-navy-900 dark:text-white">Everything is fresh</p>
                  <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">No listings have gone stale.</p>
                </div>
              )}
              <div className="space-y-3">
                {(stale ?? []).map((l) => {
                  const days = daysAgo(l.updated_at);
                  return (
                    <div key={l.id} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-navy-900">
                      <ListingThumb photo={l.photo} compact />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-extrabold text-navy-900 dark:text-white">{l.title}</p>
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${STATUS_STYLE[l.status] ?? 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}>{l.status}</span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                          <span className="font-extrabold text-brand-600">₱{Number(l.price).toLocaleString()}</span>/mo · by {l.owner_name}
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-slate-400">Last updated {days} day{days === 1 ? '' : 's'} ago</p>
                      </div>
                      <Link to={`/listing/${l.id}`}
                        className="hidden shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-bold text-navy-700 transition hover:bg-slate-50 sm:flex dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
                        <ExternalLink size={13} /> View
                      </Link>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Users */}
          {tab === 'users' && (
            <section>
              {users === null && (
                <p className="flex items-center justify-center gap-2 py-16 text-slate-500"><Loader2 size={18} className="animate-spin" /> Loading…</p>
              )}
              {users !== null && users.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center dark:border-slate-700 dark:bg-navy-900">
                  <Users size={36} className="mx-auto mb-3 text-slate-400" />
                  <p className="font-bold text-navy-900 dark:text-white">No users found</p>
                </div>
              )}
              <div className="space-y-3">
                {(users ?? []).map((u) => (
                  <div key={u.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-navy-900">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy-800 text-sm font-extrabold text-white dark:bg-brand-500">
                      {u.name?.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1 basis-44">
                      <p className="truncate font-extrabold text-navy-900 dark:text-white">
                        {u.name}
                        {u.id === me?.id && <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 align-middle text-[10px] font-bold uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">you</span>}
                      </p>
                      <p className="truncate text-sm font-medium text-slate-500 dark:text-slate-400">{u.email}</p>
                      <p className="mt-0.5 text-xs font-medium text-slate-400">Joined {new Date(u.created_at.replace(' ', 'T')).toLocaleDateString()}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={u.role}
                        disabled={u.id === me?.id || roleBusy === u.id}
                        onChange={(e) => changeRole(u, e.target.value)}
                        aria-label={`Role for ${u.name}`}
                        className={`rounded-lg border-0 px-2.5 py-1.5 text-xs font-bold capitalize outline-none transition focus:ring-2 focus:ring-brand-400 disabled:opacity-60 ${ROLE_STYLE[u.role] ?? 'bg-slate-100 text-slate-600'}`}
                      >
                        <option value="student">student</option>
                        <option value="owner">owner</option>
                        <option value="admin">admin</option>
                      </select>
                      {resetFor === u.id ? (
                        <span className="inline-flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="New password (8+)"
                            autoFocus
                            className="w-40 max-w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-brand-500 dark:border-slate-600 dark:bg-navy-950 dark:text-white"
                          />
                          <button onClick={() => resetPassword(u)} disabled={busyId === u.id}
                            className="rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-navy-800 disabled:opacity-60 dark:bg-white dark:text-navy-900">
                            {busyId === u.id ? '…' : 'Set'}
                          </button>
                          <button onClick={() => { setResetFor(null); setNewPassword(''); }}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800">
                            Cancel
                          </button>
                        </span>
                      ) : (
                        <button onClick={() => { setResetFor(u.id); setNewPassword(''); }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:border-brand-400 hover:text-brand-600 dark:border-slate-600 dark:text-slate-300">
                          <KeyRound size={13} /> Reset
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>

      {previewId && <ListingModal listingId={previewId} onClose={() => setPreviewId(null)} />}
      {dialog}
    </div>
  );
}
