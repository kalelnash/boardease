// One place for the lazy page loaders, used by App.jsx and by the prefetcher.
export const loaders = {
  '/listing': () => import('./pages/ListingDetails'),
  '/rooms': () => import('./pages/Rooms'),
  '/map': () => import('./pages/MapPage'),
  '/favorites': () => import('./pages/Favorites'),
  '/about': () => import('./pages/About'),
  '/contact': () => import('./pages/Contact'),
  '/login': () => import('./pages/Login'),
  '/register': () => import('./pages/Register'),
  '/reservations': () => import('./pages/MyReservations'),
  '/my-listings': () => import('./pages/MyListings'),
  '/admin': () => import('./pages/Admin'),
};
