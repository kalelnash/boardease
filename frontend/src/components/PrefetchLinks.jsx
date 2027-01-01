import { useEffect } from 'react';
import { loaders } from '../routes';

// When a link is hovered or touched, load its page in the background
// so the click feels instant.
export default function PrefetchLinks() {
  useEffect(() => {
    const done = {};
    function warm(e) {
      const a = e.target.closest && e.target.closest('a[href^="/"]');
      if (!a) return;
      const path = '/' + a.getAttribute('href').split(/[?#]/)[0].split('/')[1];
      if (loaders[path] && !done[path]) {
        done[path] = true;
        loaders[path]();
      }
    }
    document.addEventListener('pointerover', warm, { passive: true });
    document.addEventListener('touchstart', warm, { passive: true });
    return () => {
      document.removeEventListener('pointerover', warm);
      document.removeEventListener('touchstart', warm);
    };
  }, []);
  return null;
}
