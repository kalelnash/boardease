# TupiStay UI Update Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply the `tupistay-ui.zip` design package to the frontend without changing `api/`, preserving existing validation and action logic while adding Field, toast, confirm-tone, and modal styling behavior.

**Architecture:** Replace matching frontend files from the archive, then adapt the existing React components to the package's `Field`, `toast`, `Toaster`, and tone-aware `ConfirmDialog` APIs. Keep API calls and state transitions in their existing components; only add UI feedback and explicit confirm tones.

**Tech Stack:** React 19, Vite, Tailwind CSS 4, Vitest, lucide-react, Playwright for browser verification.

**Spec:** `docs/superpowers/specs/2026-12-17-frontend-design.md` plus the current user request: extract `tupistay-ui.zip`, replace matching files, preserve API and logic, use Field everywhere appropriate, add toast feedback, explicit confirm tones, update modal styling, test mobile/dark mode, and capture four screenshots.

## Global Constraints

- Do not modify any file under `api/`.
- Preserve existing validation, API calls, loading states, auth role guards, and form state.
- `tupistay-ui.zip` is the source of the new Field, toast, Toaster, ConfirmDialog, Login, App, index CSS, ContactSection, and Hero files.
- Use short plain toast messages: success for completed actions and error for failed actions.
- Use explicit confirm tones only when the guessed tone would be wrong.
- Keep dialogs keyboard accessible: Escape closes, overlay click closes, focus moves to the primary action.
- Test responsive mobile layout and dark mode.

## Review Focus

- A password field must keep show/hide behavior and required/min-length validation.
- A select or textarea must retain its existing value and change handler.
- A failed API action must show an error toast without changing the existing inline error state.
- A confirm dialog must close on Escape and preserve the pending Promise resolution.
- A listing form must still require title, description, price, location, and total slots.
- The archive extraction must not overwrite API files or unrelated frontend files.

---

### Task 1: Extract the UI package

**Files:**
- Replace: `frontend/src/App.jsx`
- Replace: `frontend/src/index.css`
- Replace: `frontend/src/lib/toast.js`
- Replace: `frontend/src/components/Field.jsx`
- Replace: `frontend/src/components/Toaster.jsx`
- Replace: `frontend/src/components/ConfirmDialog.jsx`
- Replace: `frontend/src/components/ContactSection.jsx`
- Replace: `frontend/src/components/Hero.jsx`
- Replace: `frontend/src/pages/Login.jsx`
- Verify untouched: `api/**`

**Interfaces:**
- Consumes: `tupistay-ui.zip` entries named above.
- Produces: `Field`, `toast`, `Toaster`, and tone-aware `useConfirm` APIs used by later tasks.

- [ ] **Step 1: Extract the archive into `frontend/` with matching files overwritten**

Run from the repository root:

`tar -xf tupistay-ui.zip -C frontend`

- [ ] **Step 2: Verify every archive entry was written and API files remain unchanged**

Run:

`tar -tf tupistay-ui.zip`

Then inspect `git -C frontend status --short` and `git diff -- api` (from the repository root). Expected: the listed frontend files changed; `api/` has no diff from this task.

- [ ] **Step 3: Run the existing build**

Run: `cd frontend && npm run build`

Expected: PASS. If the package build fails because of the extracted files, fix only the package integration.

### Task 2: Adopt Field in every form control

**Files:**
- Modify: `frontend/src/pages/Login.jsx`
- Modify: `frontend/src/pages/Register.jsx`
- Modify: `frontend/src/components/ListingForm.jsx`
- Modify: `frontend/src/components/Hero.jsx`
- Test: `frontend/src/components/Field.test.jsx` (create)

**Interfaces:**
- Consumes: `Field` from `components/Field.jsx`.
- Produces: floating-label controls with existing `value`, `onChange`, `required`, `minLength`, `type`, and `as` behavior.

- [ ] **Step 1: Write a failing Field rendering test**

Create `frontend/src/components/Field.test.jsx` using `react-dom/server`. Assert:
- `Field({ label: 'Email', type: 'email', required: true })` renders `placeholder=" "` and `aria?` not required.
- `Field({ label: 'Role', as: 'select' })` renders a `<select>` containing the supplied option.
- `Field({ label: 'Notes', as: 'textarea' })` renders a `<textarea>`.

Run: `cd frontend && npm test -- src/components/Field.test.jsx`

Expected: FAIL because the test cannot render the required behavior or the component is not integrated.

- [ ] **Step 2: Implement the minimal Field test fix**

Keep the extracted `Field` component as the implementation. If the test reveals a missing prop passthrough or label behavior, make the smallest fix in `components/Field.jsx`.

- [ ] **Step 3: Run the Field test**

Run: `cd frontend && npm test -- src/components/Field.test.jsx`

Expected: PASS.

- [ ] **Step 4: Convert Login, Register, ListingForm, and Hero form controls**

Use `Field` for text inputs, password inputs, selects, and textareas. Keep existing `value`, `onChange`, `required`, `minLength`, `min`, `max`, `step`, `type`, option values, and placeholders. Preserve the ListingForm checkbox as a dedicated checkbox control because it is a boolean toggle, not a text field.

- [ ] **Step 5: Verify form behavior in the browser**

Run a Playwright smoke script against the Vite dev server. Expected:
- Login and Register show floating-label fields and password show/hide controls.
- ListingForm retains all existing required fields and option values.
- Hero filter form still updates its existing state.

### Task 3: Wire toast feedback to every requested action

**Files:**
- Modify: `frontend/src/pages/Login.jsx`
- Modify: `frontend/src/pages/Register.jsx`
- Modify: `frontend/src/components/Navbar.jsx`
- Modify: `frontend/src/components/ListingDetailsView.jsx`
- Modify: `frontend/src/pages/MyReservations.jsx`
- Modify: `frontend/src/components/ReservationInbox.jsx`
- Modify: `frontend/src/components/ListingForm.jsx`
- Modify: `frontend/src/pages/MyListings.jsx`
- Modify: `frontend/src/components/PhotoUpload.jsx`
- Modify: `frontend/src/lib/favorites.js`
- Modify: `frontend/src/pages/Admin.jsx`

**Interfaces:**
- Consumes: `toast` from `lib/toast.js`.
- Produces: success/error feedback after each requested action without changing API request bodies or state transitions.

- [ ] **Step 1: Add toast imports and success/error calls**

Use these short messages:
- Login: `Logged in` / `Login failed`
- Register: `Account created` / `Registration failed`
- Logout: `Logged out` / `Logout failed`
- Reserve: `Reservation sent` / `Request failed`
- Cancel: `Reservation cancelled` / `Cancel failed`
- Approve: `Reservation approved` / `Approve failed`
- Decline: `Reservation declined` / `Decline failed`
- Listing save/create: `Listing saved` / `Listing created` / `Listing not saved`
- Listing delete: `Listing deleted` / `Delete failed`
- Photo upload: `Photos uploaded` / `Upload failed`
- Photo delete: `Photo deleted` / `Delete failed`
- Favorite add/remove: `Added to favorites` / `Removed from favorites` / `Favorite failed`
- Admin verify/reject: `Listing verified` / `Listing rejected` / `Action failed`

- [ ] **Step 2: Keep existing inline errors and validation**

Do not replace existing `setError`, `setReserveMsg`, `alert`, or form validation. Toast calls supplement them.

- [ ] **Step 3: Verify requested action coverage**

Run `rg "toast\\.(success|error)" frontend/src`. Expected: one success and one error call in each action surface, including both listing create/update and favorite add/remove.

- [ ] **Step 4: Run the full test suite and build**

Run: `cd frontend && npm test && npm run build`

Expected: PASS.

### Task 4: Set explicit confirm tones and restyle modal surfaces

**Files:**
- Modify: `frontend/src/components/ListingForm.jsx`
- Modify: `frontend/src/components/ReservationInbox.jsx`
- Modify: `frontend/src/pages/Admin.jsx`
- Modify: `frontend/src/components/SlotControls.jsx`
- Modify: `frontend/src/components/ListingModal.jsx`
- Modify: `frontend/src/components/DirectionsLink.jsx`

**Interfaces:**
- Consumes: `confirm(message, { tone })` from `useConfirm`.
- Produces: explicit `success` or `danger` tone only where the guessed tone is wrong; modal surfaces share the confirm dialog animation and icon-header style.

- [ ] **Step 1: Add explicit tones where guessing is wrong**

Use:
- ListingForm create: `{ tone: 'success' }`
- ReservationInbox decline: `{ tone: 'danger' }`
- Admin reject: `{ tone: 'danger' }`
- SlotControls walk-in: `{ tone: 'success' }`

Leave existing guessed tones unchanged for delete/cancel/logout/save/approve/verify/reserve.

- [ ] **Step 2: Update ListingModal and DirectionsLink**

Add `fade-in` to the backdrop and `dialog-in` to the panel. Use a rounded-3xl panel, icon header, and the same dark-mode colors as `ConfirmDialog`. Preserve the topmost-modal Escape behavior in ListingModal. Add Escape handling to DirectionsLink.

- [ ] **Step 3: Verify keyboard and modal behavior**

Run a Playwright script that opens ListingModal and DirectionsLink, presses Escape, and verifies both close. Expected: both dialogs close, overlay click closes, and focus returns to the opener where the existing component supports it.

### Task 5: Verify responsive/dark behavior and capture screenshots

**Files:**
- Create: session-state screenshots under `C:\Users\User\.copilot\session-state\d8929cbf-7118-41f0-94ab-69d49f511675\files\`
- No repository file changes required for screenshots.

**Interfaces:**
- Consumes: running Vite dev server and mocked API responses for auth/listings.
- Produces: login, register, listing form, and confirm-dialog screenshots at mobile width in dark mode.

- [ ] **Step 1: Run full frontend verification**

Run: `cd frontend && npm test && npm run lint && npm run build`

Expected: 0 failures, 0 lint errors, build exit 0.

- [ ] **Step 2: Start Vite and capture mobile dark-mode screenshots**

Use Playwright with a 390x844 viewport and dark mode enabled. Mock `/api/auth/me.php`, `/api/listings/mine.php`, and required POST responses. Capture:
- Login
- Register
- Listing form
- Confirm dialog

Save each screenshot in the session-state `files/` directory.

- [ ] **Step 3: Inspect screenshots and responsive behavior**

Verify:
- No horizontal overflow at 390px.
- Floating labels remain legible in dark mode.
- Dialogs are rounded, icon-led, animated, and Escape-closeable.
- The confirm dialog screenshot shows the explicit tone.

- [ ] **Step 4: Run final requirement checklist**

Re-read the user request and verify each item:
- archive extracted and matching files replaced
- Field used in all applicable form controls
- toast success/error added to every requested action
- explicit confirm tones set where guesses are wrong
- ListingModal/DirectionsLink match dialog style
- API unchanged
- mobile/dark tested
- four screenshots captured

