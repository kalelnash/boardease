import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Field from './Field';

describe('Field', () => {
  it('renders text, select, textarea, and password controls', () => {
    const input = renderToStaticMarkup(<Field label="Email" type="email" required />);
    const select = renderToStaticMarkup(
      <Field label="Role" as="select"><option value="student">Student</option></Field>
    );
    const textarea = renderToStaticMarkup(<Field label="Notes" as="textarea" />);
    const password = renderToStaticMarkup(<Field label="Password" type="password" required />);
    const checkbox = renderToStaticMarkup(<Field label="Show contact" type="checkbox" />);

    expect(input).toContain('placeholder=" "');
    expect(input).toContain('type="email"');
    expect(input).toMatch(/<input[^>]*id="[^"]+"[^>]*>/);
    expect(input).toMatch(/<label[^>]*for="[^"]+"/);
    expect(select).toContain('<select');
    expect(select).toContain('<option value="student">Student</option>');
    expect(textarea).toContain('<textarea');
    expect(password).toContain('type="password"');
    expect(password).toContain('aria-label="Show password"');
    expect(checkbox).toMatch(/<label[^>]*><input[^>]*type="checkbox"/);
  });

  it('uses Field for every form control in Register and ListingForm', () => {
    // Hero's search bar is exempt: it's a combobox with custom pill filters
    // (HeroSearch.jsx), not a floating-label form field.
    const sources = [
      readFileSync(new URL('../pages/Register.jsx', import.meta.url), 'utf8'),
      readFileSync(new URL('./ListingForm.jsx', import.meta.url), 'utf8'),
    ];

    for (const source of sources) {
      expect(source).toContain("import Field from");
      expect(source).not.toMatch(/<(input|select|textarea)\b/);
    }
  });
});
