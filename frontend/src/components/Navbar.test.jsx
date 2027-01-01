import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../auth';
import Navbar from './Navbar';

describe('Navbar', () => {
  it('links About and Contact to homepage sections', () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter>
        <AuthProvider>
          <Navbar />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(markup).toContain('href="/#about"');
    expect(markup).toContain('href="/#contact"');
    expect(markup).not.toContain('href="/about"');
    expect(markup).not.toContain('href="/contact"');
  });
});
