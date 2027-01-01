import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const source = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('toast wiring', () => {
  it('adds success and error feedback to every requested action surface', () => {
    const checks = [
      ['../pages/Login.jsx', 'toast.success', 'toast.error'],
      ['../pages/Register.jsx', 'toast.success', 'toast.error'],
      ['../components/Navbar.jsx', 'toast.success', 'toast.error'],
      ['../components/ListingDetailsView.jsx', 'toast.success', 'toast.error'],
      ['../pages/MyReservations.jsx', 'toast.success', 'toast.error'],
      ['../components/ReservationInbox.jsx', 'toast.success', 'toast.error'],
      ['../components/ListingForm.jsx', 'toast.success', 'toast.error'],
      ['../pages/MyListings.jsx', 'toast.success', 'toast.error'],
      ['../components/PhotoUpload.jsx', 'toast.success', 'toast.error'],
      ['./favorites.js', 'toast.success', 'toast.error'],
      ['../pages/Admin.jsx', 'toast.success', 'toast.error'],
    ];

    for (const [path, success, error] of checks) {
      const text = source(path);
      expect(text, path).toContain(success);
      expect(text, path).toContain(error);
    }
  });
});
