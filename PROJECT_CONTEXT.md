# TupiStay — Project Context for AI Developers

> Generated from direct source inspection on 2026-12-18. All paths are relative to repo root
> `C:\wamp64\www\boardease\boardease\` unless absolute.

---

## 1. Project Overview

**TupiStay** is a boarding-house finder for Tupi, South Cotabato, Philippines (target area: near SEAIT).
Students browse verified room listings, view details/photos/maps, reserve rooms, and owners manage
listings with photos, pricing, amenities, and reservation requests. An admin verifies listings before
they appear publicly.

- **Stack:** React 19 + Vite 6 + Tailwind CSS v4 frontend (`frontend/`), PHP 8.2 + PDO/MySQL backend (`api/`).
- **Database:** MySQL `boardease` at `localhost:3306`, user `root`, empty password (WAMP defaults).
- **Dev servers:** Vite dev server on `http://localhost:5173`; PHP served by WAMP/Apache at
  `http://localhost/boardease/boardease/api`.
- **Git:** remote `github.com/kalelnash/boardease.git`, branch `main`.

## 2. Repository Layout

```
boardease/
├── api/                        PHP backend (one file per endpoint)
│   ├── config/bootstrap.php    PDO connection, JSON input, session, exception handler
│   ├── middleware/auth.php     401 if no session user
│   ├── middleware/csrf.php     403 if X-CSRF-Token missing/mismatch
│   ├── middleware/role.php     403 unless $SESSION['role'] in $allowed
│   ├── auth/                   login, register, logout, me
│   ├── listings/               list, show, create, update, delete, mine,
│   │                           photos, photo_delete, slots, _fields (shared validator)
│   ├── reservations/           create, decide, cancel, inbox, mine
│   ├── admin/                  pending, verify, reject, stale
│   ├── favorites.php           GET ids / POST toggle
│   └── uploads/                uploaded listing photos (served statically)
├── database/
│   ├── schema.sql              base schema + 2 seed listings
│   └── migrations/             001–005 (applied to live DB)
├── docs/superpowers/           design specs/plans from earlier sessions
├── frontend/
│   ├── index.html
│   ├── package.json            deps + scripts (see §9)
│   ├── vite.config.js          /api proxy → http://localhost/boardease/boardease/api
│   └── src/
│       ├── main.jsx            mounts <App/>, imports index.css + leaflet css
│       ├── App.jsx             routes + auth guards + scroll-to-top wrapper
│       ├── api.js              fetch wrapper: CSRF header, 401 handler, listings cache
│       ├── auth.jsx            AuthProvider context (login/register/logout/refresh)
│       ├── index.css           Tailwind v4 theme tokens + utilities
│       ├── pages/              12 page components (see §6)
│       ├── components/         22 shared components (see §6)
│       ├── lib/                favorites.js, similarity.js, semanticSimilarity.js,
│       │                       similarity.test.js
│       └── assets/             hero.png, tupistay_kubo.png (logo, referenced in public?)
```

## 3. Database Schema

Defined in `database/schema.sql`, extended by `database/migrations/*.sql` (all applied).

### `users`
`id, name VARCHAR(100), email VARCHAR(150) UNIQUE, password_hash, role ENUM('student','owner','admin'), created_at`.

### `listings`
`id, owner_id→users, title, description, price DECIMAL(8,2), gender_policy ENUM('male','female','mixed'),
lat/lng DECIMAL(10,7), total_slots, occupied (CHECK occupied<=total_slots),
status ENUM('pending','verified','rejected') DEFAULT 'pending',
updated_at TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` (this is the 14-day stale clock).

Migration-added columns:
- `002`: `directions TEXT`
- `003`: `room_type ENUM('solo','shared')`, `deposit`, `water_included`, `electricity_included`,
  `wifi`, `private_cr`, `cooking_allowed` (TINYINT), `curfew_time TIME`,
  `visitor_policy VARCHAR(255)`, `contact_number VARCHAR(20)`, `contact_consent TINYINT DEFAULT 0`
- `004`: `address VARCHAR(255)`, plus `favorites` table `(user_id, listing_id, PK both, FK cascade)`
- `005`: `facebook_url VARCHAR(255)`, `contact_email VARCHAR(150)`

### `photos`
`id, listing_id→listings ON DELETE CASCADE, path VARCHAR(255)` (relative path like `uploads/xxx.png`).

### `reservations`
`id, listing_id→listings, student_id→users, status ENUM('pending','approved','declined','cancelled'), created_at`.

### `login_attempts`
`id, email, ip, success TINYINT, attempted_at` + index `(email,ip,attempted_at)` — rate limiting.

## 4. Backend API

All endpoints return JSON (`Content-Type: application/json`), use session cookies
(`httponly`, `samesite=Lax`), and mutations require `X-CSRF-Token` header. Auth endpoints
(login/register) are exempt from CSRF (pre-auth). All SQL uses prepared statements.

Bootstrap (`api/config/bootstrap.php`): PDO to `boardease`, `$input` = decoded JSON body,
`$pdo`, session start, JSON exception handler.

### Auth — `api/auth/`
- `login.php` POST `{email,password}` — 5-fail/15min/IP+email rate limit → 429; on success
  `session_regenerate_id`, sets `$_SESSION['user_id'/'role'/'csrf']`, returns `{name, role, csrf}`.
- `register.php` POST `{name,email,password,role}` — creates user, then frontend auto-logins.
- `logout.php` POST — destroys session.
- `me.php` GET — returns `{id,name,email,role,csrf}` or 401.

### Listings — `api/listings/`
- `list.php` GET — public. Verified listings only. SELECTs id,title,description,address,price,
  gender_policy,lat,lng,total_slots,`available=total_slots-occupied`,updated_at,
  `owner_name` (JOIN users), `contact_number` **only if contact_consent=1**, facebook_url,
  contact_email, first `photo`, and `photos` JSON array (all photos ordered by id).
  Query params: `max_price`, `gender`. ORDER BY price.
- `show.php` GET `?id=` — full listing incl. detail fields, photos, owner_name; `contact_number`
  omitted unless consent.
- `mine.php` GET — owner's listings with all fields + photos.
- `create.php` POST — owner only; validates via `_fields.php`; status starts `pending`.
- `update.php` POST `{id,...}` — owner only; **any change to content fields sets status back to
  `pending`** (forces re-verification); slot-only/walk-in changes don't.
- `delete.php` POST `{id}` — owner only; blocked if listing has reservations.
- `photos.php` POST multipart `listing_id` + `photo` — uploads to `api/uploads/`, inserts row.
- `photo_delete.php` POST `{id}` — deletes photo row + file.
- `slots.php` POST — walk-in/remove boarder: adjusts `occupied` (and auto status logic),
  resets `updated_at`.
- `_fields.php` — shared validator `listing_detail_fields($input)` for optional detail fields;
  returns only keys present. Also validates core fields in create/update.

### Reservations — `api/reservations/`
- `create.php` POST `{listing_id}` — **student role only**; owner cannot reserve own listing (403);
  rejects if listing full or duplicate pending/approved; inserts `pending`. Does NOT increment occupied.
- `decide.php` POST `{id, decision}` — owner of listing; approve → `occupied++` (with CHECK),
  decline → status only.
- `cancel.php` POST `{id}` — student cancels own; frees slot **only if status was approved**
  (`occupied--`); pending/declined just change status.
- `inbox.php` GET — owner's incoming reservation requests with listing + student info.
- `mine.php` GET — student's own reservations with listing info.

### Admin — `api/admin/` (all require `admin` role)
- `pending.php` GET — listings with status `pending`.
- `verify.php` POST `{listing_id}` — status → `verified`.
- `reject.php` POST `{listing_id}` — status → `rejected`.
- `stale.php` GET — verified listings with `updated_at` older than 14 days.

### Favorites — `api/favorites.php`
- GET — returns array of favorited listing_ids for logged-in user.
- POST `{listing_id, favorite:bool}` — toggle insert/delete. Roles: student/owner/admin.

## 5. Frontend Architecture

### Data flow
`api.js` wraps `fetch('/api/...')` (Vite proxies `/api` → Apache). Auto-attaches
`X-CSRF-Token` on non-GET. `setUnauthorizedHandler` logs user out on any 401.
`getListings()` caches `listings/list.php` in memory; `invalidateListings()` busts it.
`photoUrl(path)` prefixes `/api/` for upload paths.

`auth.jsx` — `AuthProvider` fetches `auth/me.php` on mount, exposes
`{user, loading, login, register, logout, refresh}` via `useAuth()`. `user` shape:
`{id,name,email,role}`.

### Design system (`src/index.css`, Tailwind v4 `@theme`)
- Fonts: Poppins (`--font-sans`).
- Colors: `navy-*` scale (50–950, navy-900 `#14213d`), `brand-*` (brand-500 `#f97316` orange),
  aliases `lagoon-*`→navy, `coral-*`→brand, `cream`.
- `.dark` class on `<html>` toggles dark theme (ThemeToggle).
- Utilities: `.no-scrollbar`, `.page-in` (page transition), `.price-pin` (Leaflet marker CSS).
- Logo asset `tupistay_kubo.png`, title "TupiStay".

### Pages & routes (`src/App.jsx`)
| Route | Component | Guard |
|---|---|---|
| `/` | Home | — |
| `/listing/:id` | ListingDetails | — |
| `/about`, `/contact` | About, Contact | — |
| `/rooms` | Rooms (browse/search) | — |
| `/favorites` | Favorites | — |
| `/map` | MapPage | — |
| `/login`, `/register` | Login, Register | GuestOnly |
| `/reservations` | MyReservations | role=student |
| `/my-listings` | MyListings | role=owner |
| `/admin` | Admin | role=admin |
| `*` | → `/` | — |

`Page` wrapper: `pt-20` on non-home pages, `pb-16`, scroll-to-top on route change.
Page horizontal padding convention: `px-5 lg:px-[60px]`.

### Key components
- `Navbar.jsx` — h-[72px], logo left, centered nav links, right group: ThemeToggle +
  role link (My Listings/My Reservations/Admin) + user name + logout icon; mobile hamburger.
- `ListingCard.jsx` — photo carousel (‹ › arrows + counter when `photos.length>1`),
  favorite heart, owner avatar+name, address, price, slots, gender, `timeAgo(updated_at)`,
  Get Directions, contact icon row (phone bubble tooltip / Facebook / Gmail — see §8).
- `ListingDetailsView.jsx` — full details UI extracted from page; reused by page AND
  `ListingModal`. Props include `semanticEnabled` (TF.js off inside modal).
- `ListingModal.jsx` — accessible dialog: portal, `role=dialog aria-modal`, Escape/backdrop/X
  close, body scroll lock, focus to close btn, "Full page ↗" link. Nested-modal Escape handled
  via `modalSeq` mount-once guard.
- `Carousel.jsx` — scroll-snap horizontal carousel, navy arrow buttons (dark for visibility),
  auto-disable at ends.
- `PhotoGallery.jsx` — lightbox gallery. `DirectionsLink.jsx` — directions modal + MiniMap.
  `MiniMap.jsx`, `LocationPicker.jsx` — Leaflet maps. `House3D.jsx` — react-three-fiber decorative.
- `ListingForm.jsx` — create/edit form incl. detail fields, address, FB/Gmail inputs,
  contact consent checkbox, LocationPicker.
- `PhotoUpload.jsx`, `SlotControls.jsx`, `ReservationInbox.jsx`, `ConfirmDialog.jsx`,
  `Hero.jsx`, `HomeExtras.jsx`, `Reveal.jsx`, `SectionHeader.jsx`, `ThemeToggle.jsx`,
  `PasswordInput.jsx`, `Footer.jsx`.

### Pages detail
- `Home.jsx` — hero search (max price + gender → `/rooms`), Featured rooms carousel
  (240×400 portrait cards), Newly added carousel (ListingCard), how-it-works, FAQ,
  "before you rent" checklist.
- `Rooms.jsx` — all listings, search text/price/gender/sort/open-slots filters.
- `MapPage.jsx` — Leaflet map, price-pin markers, listing rail; **geolocates user on load**
  (fallback Tupi center); pin popup "View details" + rail cards open `ListingModal`
  (no navigation).
- `ListingDetails.jsx` — renders `ListingDetailsView`; reserves flow; similar listings.
- `Favorites.jsx` — grid of favorited listings + empty state.
- `MyListings.jsx` — owner CRUD, photos, slots, delete.
- `MyReservations.jsx` — student's reservation list + cancel.
- `Admin.jsx` — pending queue (preview/verify/reject), stale report.
- `Login.jsx`, `Register.jsx`, `About.jsx`, `Contact.jsx`.

### lib/
- `favorites.js` — favorites state: server-backed via `api/favorites.php` when logged in,
  localStorage fallback for guests; optimistic toggle.
- `similarity.js` — keyword-overlap ranking `scoreListings(listings, target, n)` (fallback).
- `semanticSimilarity.js` — lazy TensorFlow.js Universal Sentence Encoder:
  `loadEncoder()` (dynamic import, cached promise), `embed()`, cosine similarity,
  `semanticScoreListings()`. English-only model.
- `similarity.test.js` — vitest unit tests for keyword version.

## 6. Features Status

**Working & verified live:**
- Browse/search/filters, featured + newly-added carousels, map with geolocation + price pins
- Listing details page + modal quick-view (map pins, rail, card eye button)
- Multi-photo card carousel, contact icons (phone bubble w/ animation, FB, Gmail)
- Favorites (server-synced + guest localStorage) with `/favorites` page
- Reservations full flow (request → owner approve/decline → slot accounting → cancel)
- Owner listings CRUD + photo upload/delete + walk-in slot controls
- Admin verify/reject/stale
- Contact consent gating (number never sent without `contact_consent=1`)
- Address field, listing detail fields (room type, deposit, utilities, wifi, CR, cooking,
  curfew, visitor policy)
- Dark mode, responsive navbar, login rate limiting, CSRF on all mutations
- Semantic similar-listings (TF.js USE, lazy, keyword fallback)

**Partial / caveats:**
- TF.js model ~28 MB first download (~15 s desktop); unmeasured on mobile; English-only.
- Geolocation is a one-time snapshot on map load, not live tracking.
- Favorites for guests are localStorage-only (no cross-device).

**Missing (deliberately skipped):**
- Owner profile picture (no avatar column/feature).
- Owner email shown publicly (only stored as optional `contact_email` link).
- Tagalog semantic matching (USE is English-only).

## 7. Security & Business Rules (verified by audit)

- Owner cannot reserve own listing → 403 (`create.php` student-only).
- `occupied` only changes on approve (+1) and cancel-of-approved (−1); pending reserve/cancel
  don't touch it.
- CSRF required on every POST except login/register.
- `updated_at ON UPDATE CURRENT_TIMESTAMP` resets the 14-day stale timer on ANY listing write
  (including slot changes).
- `contact_number` gated by `contact_consent` in both `list.php` and `show.php`;
  `facebook_url`/`contact_email` are public-by-design opt-in fields.
- Editing a verified listing's content → back to `pending` (admin re-review).
- Login: 5 failures per email+IP per 15 min → 429; session id regenerated on login.

## 8. Environment & Commands

- PHP CLI: `C:/wamp64/bin/php/php8.2.29/php.exe`
- DB: `boardease` @ localhost:3306, root / (empty)
- Dev: `cd frontend && npm run dev` → http://localhost:5173 (WAMP must be running)
- Build: `npm run build` (in `frontend/`); lint: `npm run lint` (oxlint); test: `npm run test` (vitest)
- IMPORTANT: `rollup`/`vite` are pinned to `npm:@rollup/wasm-node` via `overrides` — do not change.
- Vite proxies `/api` → `http://localhost/boardease/boardease/api` (vite.config.js).

### Test users (password `testpass123`)
- `admin@test.dev` (admin), `owner2@test.dev`, `fieldowner@test.dev` (owner),
  `devin.check@test.dev` (student). NOTE: `owner@test.dev` password is broken
  ("Wrong email or password") — known issue.
- Listing 6 "Field Test House" is the main test listing (has 2 photos, fb/email/phone set).
  Listings 8–12 "SemTest *" were added for TF.js ranking tests.

## 9. Dependencies

Runtime (`frontend/package.json`): react 19, react-dom, react-router-dom 7, leaflet,
react-leaflet, three + @react-three/fiber + @react-three/drei (House3D), tailwindcss 4 +
@tailwindcss/vite, lucide-react (icons), @tensorflow/tfjs 4.22 +
@tensorflow-models/universal-sentence-encoder 1.3.3 (lazy-loaded, separate chunks ~522KB esm +
~1.9MB dist).
Dev: vite 6, @vitejs/plugin-react, vitest, oxlint.
Note: `npm audit` flags 3 vulns in vitest/tinypool dev tooling only — not shipped.

## 10. Known Issues / Technical Debt

- `owner@test.dev` login broken (seed/bcrypt mismatch).
- SemTest listings (8–12) are test data left verified in DB.
- lucide-react has no `Facebook` brand export → ThumbsUp icon used for FB link.
- `photos` JSON_ARRAYAGG subquery in list.php is fine at current scale; consider JOIN+group
  if listings grow large.
- No pagination on `list.php` — returns all verified listings.
- Uploads have no auth check beyond endpoint role; files served statically from `api/uploads/`.
- Owner email/Facebook-as-profile-photo deferred per user request.

## 11. Conventions & Decisions

- PHP: plain procedural endpoints, one file per action, early `exit(json_encode(...))` errors,
  `$allowed` array before `require role.php`.
- React: function components + hooks, Tailwind utility classes, `api()` helper for all calls,
  `useAuth()` for session, `ListingCard` reused across Home/Rooms/Favorites/Map rail.
- Modals: `ConfirmDialog`, `DirectionsLink`, `PhotoGallery`, `ListingModal` — all portal-based,
  Escape+backdrop close, scroll lock.
- Comments are sparse; do not add/remove unless asked.
- Commits use conventional-ish messages; recent: `5e453b2` (listing fields+favorites+redesign),
  `e984e93` (/favorites page). **Uncommitted work exists**: modal/navbar/spacing redesign,
  TF.js similarity, carousel arrows, map geolocation, featured card resize, multi-photo cards,
  contact channels (migration 005 + UI). Check `git status` before committing.

## 12. Recommended Next Steps

1. Commit pending work (possibly split: modal/nav redesign, TF.js, contact channels).
2. Clean up SemTest listings if they were only for the ranking test.
3. Consider lazy-loading `list.php` pagination or `photos` via separate endpoint at scale.
4. Owner profile picture / Facebook profile feature if requested.
5. Mobile TF.js load-time measurement; consider hosting model weights locally to avoid tfhub.dev dependency.
