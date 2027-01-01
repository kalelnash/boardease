import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { AuthProvider, useAuth, roleHome } from './auth';
import Navbar from './components/Navbar';
const Rooms = lazy(() => import('./pages/Rooms'));
import Home from './pages/Home';
const ListingDetails = lazy(() => import('./pages/ListingDetails'));
const MapPage = lazy(() => import('./pages/MapPage'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const MyReservations = lazy(() => import('./pages/MyReservations'));
const MyListings = lazy(() => import('./pages/MyListings'));
const Admin = lazy(() => import('./pages/Admin'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Favorites = lazy(() => import('./pages/Favorites'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const Forbidden = lazy(() => import('./pages/Forbidden'));
import Footer from './components/Footer';
import AuthPrompt from './components/AuthPrompt';
import ErrorBoundary from './components/ErrorBoundary';
import PageFallback from './components/PageFallback';
import PrefetchLinks from './components/PrefetchLinks';
import Toaster from './components/Toaster';
import ScrollTopButton from './components/ScrollTopButton';
import NotFound from './pages/NotFound';

function RequireRole({ role, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="p-8 text-center text-slate-500">Loading…</p>;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (role && user.role !== role) return <Forbidden />;
  return children;
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  const [searchParams] = useSearchParams();
  if (loading) return <p className="p-8 text-center text-slate-500">Loading…</p>;
  if (user) {
    const next = searchParams.get('next');
    const dest = next && next.startsWith('/') && !next.startsWith('//') ? next : roleHome(user.role);
    return <Navigate to={dest} replace />;
  }
  return children;
}

function Page({ children }) {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    const timer = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }, 500);
    return () => clearTimeout(timer);
  }, [pathname, hash]);
  useEffect(() => {
    const names = { '/': 'Find a boarding house', '/rooms': 'All rooms', '/map': 'Map', '/about': 'About', '/contact': 'Contact', '/favorites': 'Favorites', '/privacy': 'Privacy Policy', '/terms': 'Terms', '/login': 'Log in', '/register': 'Register' };
    document.title = (names[pathname] ? names[pathname] + ' · ' : '') + 'TupiStay';
  }, [pathname]);
  if (pathname === '/admin') return <main className="w-full pb-16">{children}</main>;
  return <main key={pathname} className={`page-in w-full pb-16 ${pathname === '/' ? '' : 'pt-20'}`}>{children}</main>;
}

// Site chrome (navbar/footer) is hidden on /admin — the dashboard renders its own.
function Shell() {
  const { pathname } = useLocation();
  const isAdmin = pathname === '/admin';
  return (
    <>
      {!isAdmin && <Navbar />}
      <PrefetchLinks />
      <Page>
        <ErrorBoundary>
        <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/listing/:id" element={<ListingDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/favorites" element={<RequireRole role="student"><Favorites /></RequireRole>} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
          <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
          <Route path="/reservations" element={<RequireRole role="student"><MyReservations /></RequireRole>} />
          <Route path="/my-listings" element={<RequireRole role="owner"><MyListings /></RequireRole>} />
          <Route path="/admin" element={<RequireRole role="admin"><Admin /></RequireRole>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
        </ErrorBoundary>
      </Page>
      <ScrollTopButton />
      <Toaster />
      {!isAdmin && <Footer />}
      <AuthPrompt />
    </>
  );
}

export default function App() {
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  return (
    <AuthProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </AuthProvider>
  );
}
