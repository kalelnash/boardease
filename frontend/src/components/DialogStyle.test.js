import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const source = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

describe('dialog styling and confirm tones', () => {
  it('sets explicit tones where the guessed tone is wrong', () => {
    expect(source('./ListingForm.jsx')).toMatch(/confirm\(isEdit\s*\?/);
    expect(source('./ListingForm.jsx')).toContain("{ tone: 'success' }");
    expect(source('./ReservationInbox.jsx')).toContain("confirm(msg, { tone: 'danger' })");
    expect(source('../pages/Admin.jsx')).toContain("confirm(msg, { tone: 'danger' })");
    expect(source('./SlotControls.jsx')).toContain("confirm(msg, { tone: 'success' })");
  });

  it('uses the shared dialog animation and rounded icon-header style', () => {
    for (const path of ['./ListingModal.jsx', './DirectionsLink.jsx']) {
      const text = source(path);
      expect(text, path).toContain('fade-in');
      expect(text, path).toContain('dialog-in');
      expect(text, path).toContain('rounded-3xl');
      expect(text, path).toContain("e.key === 'Escape'");
    }
  });
});
