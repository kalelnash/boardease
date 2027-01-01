import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import Home from './Home';
import About from './About';
import Contact from './Contact';

describe('Home', () => {
  it('renders about and contact sections in the homepage', () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    expect(markup).toContain('id="about"');
    expect(markup).toContain('id="contact"');
  });

  it('keeps direct About and Contact routes accessible', () => {
    const aboutMarkup = renderToStaticMarkup(<MemoryRouter><About /></MemoryRouter>);
    const contactMarkup = renderToStaticMarkup(<MemoryRouter><Contact /></MemoryRouter>);

    expect(aboutMarkup).toContain('<h1');
    expect(contactMarkup).toContain('<h1');
  });
});
