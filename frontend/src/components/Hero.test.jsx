import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Hero from './Hero';

describe('Hero', () => {
  it('renders the requested left-aligned homepage hero', () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter>
        <Hero maxPrice="" gender="" onMaxPrice={() => {}} onGender={() => {}} />
      </MemoryRouter>,
    );

    expect(markup).toContain('src="/images/bh-photo.jpg"');
    expect(markup).not.toContain('https://moveinthecity.ph');
    expect(markup).toContain('text-left');
    expect(markup).toContain('Find a room in Tupi that');
    expect(markup).toContain('Compare price, open slots and distance from SEAIT. Every listing is checked by an admin.');
    expect(markup).toContain('Under ₱1,000');
    expect(markup).toContain('Female only');
    expect(markup).toContain('Male only');
    expect(markup).toContain('Mixed');
    expect(markup).toContain('Have a boarding house?');
    expect(markup).toContain('List it with TupiStay');
  });
});
