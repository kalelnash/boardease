# BoardEase Frontend Design

**Date:** 2026-12-17
**Status:** Draft — pending approval

## Intent

BoardEase helps students in Tupi, South Cotabato find boarding houses. The PHP backend is complete (branch `backend-api`). This adds the React frontend so real users can browse, reserve, manage listings, and administer verification.

## Goals

- Browse verified listings: home grid with filters, details page, map view.
- Student flow: register/login, reserve a slot, view/cancel own reservations.
- Owner flow: register/login, create/edit listings, upload photos, adjust slots (walk-in/remove), approve/decline reservation requests.
- Admin flow: login, see pending listings and verify them, see stale listings.
- Similar listings computed in the browser from `id` + `description` (no backend endpoint).

## Non-goals

- Payments, messaging, email notifications.
- Production deployment/build hosting (dev server first; `vite build` output can be served by Apache later).
- Photo deletion/reorder UI (no backend endpoint exists).
- Rejecting listings — backend has no reject endpoint; admin can only verify. Known limitation, revisit later.
- Pagination/infinite scroll (lists are small; revisit if needed).

## Constraints

- Backend is plain PHP on WAMP at `http://localhost/boardease/boardease/api/…` — do not change its style.
- Auth is PHP session cookie + `X-CSRF-Token` header on every POST (except login/register).
- Only `verified` listings are public; the UI must still handle 404s for pending/rejected.
- Mobile-first: students will mostly use phones.
- Leaflet + OpenStreetMap tiles: free, no API key.

## Approaches considered

1. **Vite + React + Tailwind SPA in `frontend/`** (chosen) — modern tooling, component reuse, hot reload, easy map library (react-leaflet). Dev proxy makes API calls same-origin.
2. Plain HTML/JS + CDN Tailwind — rejected: no build step, but messy for this many pages and no good React ecosystem for maps/forms.
3. Server-rendered PHP views — rejected: user already chose React + Tailwind for the frontend.

## Architecture

```
boardease/                  (repo root: C:\wamp64\www\boardease\boardease)
  api/                      (existing PHP backend — unchanged except one addition)
  database/
  frontend/                 (new Vite app)
    vite.config.js          /api → http://localhost/boardease/boardease/api proxy
    src/
      api.js                fetch wrapper: JSON, X-CSRF-Token header, error handling
      auth.jsx              AuthContext: loads /api/auth/me.php on start; login/logout/register
      lib/similarity.js     description word-overlap scoring (pure, unit-testable)
      pages/                Home, ListingDetails, MapPage, Login, Register,
                            MyReservations, MyListings, ListingForm, Admin
      components/           ListingCard, FiltersBar, PhotoGallery, MiniMap, ReservationInbox
```

### API contract used

- `GET /api/listings/list.php?max_price=&gender=` → verified listings
- `GET /api/listings/show.php?id=` → listing + photos (404 if not visible)
- `POST /api/listings/create.php`, `update.php`, `photos.php` (multipart), `slots.php`, `mine.php` (GET)
- `POST /api/reservations/create.php`, `GET mine.php`, `POST cancel.php`, `POST decide.php`
- `GET /api/admin/pending.php`, `POST verify.php`, `GET stale.php`
- `POST /api/auth/register.php`, `login.php`, `logout.php`; `GET me.php`

### Backend addition required

`GET /api/reservations/inbox.php` (owner role): reservations on the owner's listings joined with student name/email and listing title, optional `?status=` filter. Needed so owners can see and decide requests — no existing endpoint exposes this. Small addition in the established style; **built and tested by the same executor before the frontend pages that consume it** (first task of the plan).

### Decisions from builder check (executor's calls)

- **Photo URLs:** `photos.php` returns `uploads/<file>`; served at `/boardease/boardease/api/uploads/<file>`. Vite proxies `/api/*` to the PHP api root, so the frontend builds photo URLs as `/api/` + path via an `api.photoUrl()` helper. Works in dev and when Apache serves the built app later.
- **Guest access:** `me.php` 401 on load just means "not logged in" — public pages (Home, Map, Details) render normally; only role-guarded routes redirect to `/login`.
- **Router:** `BrowserRouter` (clean URLs). Vite dev handles it natively; when Apache serves `dist/` later it needs a fallback rewrite to `index.html` — noted as a deployment task, not needed now.
- **Similar listings scale:** client-side scoring stays as specified; `list.php` results are cached in memory per session so it's fetched once. If listings grow large later, a backend endpoint can replace `similarity.js` without UI changes.

### Auth & CSRF

- `AuthContext` calls `me.php` on app load → `{id,name,email,role,csrf}` or null.
- Login/register update context; logout clears.
- `api.js` attaches `X-CSRF-Token` from context on every POST; on 401 it redirects to `/login`.
- Route guards by role: student pages need `student`, owner pages `owner`, admin `admin`.

### Pages

- **Home `/`**: filter bar (max price, gender policy), responsive card grid (photo thumb, title, price, available slots, gender badge). Cards link to details.
- **Details `/listing/:id`**: photo gallery, all fields, mini-map with pin, "Request to reserve" button (student, only if `available > 0` and no pending reservation), similar listings row (top 4).
- **Map `/map`**: full Leaflet map, marker per verified listing, popup → details link.
- **Login/Register**: simple forms; register picks role (student/owner — admin is DB-only).
- **My Reservations `/reservations`** (student): list with listing title, status badge, cancel button (pending/approved).
- **My Listings `/my-listings`** (owner): all own listings with status badges; create/edit form (title, description, price, gender, lat/lng — prefilled from map click later if time; slots +/- walk-in/remove buttons; photo upload; pending reservation inbox with approve/decline).
- **Admin `/admin`**: pending listings with verify buttons; stale listings table.

### Similar listings algorithm (`lib/similarity.js`)

1. Tokenize `description`: lowercase, split on non-alphanumeric, drop stopwords (small built-in list: the, a, an, and, or, of, to, in, for, with, is, are, you, your…) and tokens < 3 chars.
2. Score each other listing: `score = sharedTokens / sqrt(tokensA × tokensB)` (cosine-ish overlap).
3. Sort desc, take top 4, exclude self.
4. Unit tests with vitest: identical descriptions score highest, unrelated score ~0, self excluded.

### Styling

Tailwind, mobile-first. Clean card UI, emerald/teal accent, neutral grays. Leaflet default marker styling. No UI framework beyond Tailwind.

## What's left to the builder

- Exact component decomposition inside pages.
- Loading/error/empty states polish.
- Form validation messages wording.
- Whether lat/lng inputs are manual fields or map-click picker (manual fields acceptable for v1).

## Testing

- `npm run build` must pass.
- vitest unit tests for `similarity.js`.
- Manual browser verification of each page + role flows (documented in plan tasks).

---

## Design direction update (2026-12-17, deferred)

User rejected the pine/honey + 3D-cube direction. When frontend work resumes, apply THIS instead:

- **Reference:** airbnb.com feel — card grid, map beside listings, simple filters, large photos. Dark theme with Tailwind. Do NOT copy Airbnb's logo, name, photos, or text.
- **Palette:** "Minimal light, one accent" was selected, but custom note says dark theme — resolve as: dark theme base with a single strong accent color (confirm exact accent when resuming).
- **Hero:** no 3D animation — clean static hero.
- **3D house (House3D.jsx, react-three-fiber):** remove when redesigning.
- **Current palette tokens to replace:** lagoon-* / coral-* / paper / cream in index.css @theme.
