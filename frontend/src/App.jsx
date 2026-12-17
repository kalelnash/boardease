import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth';
import Navbar from './components/Navbar';
import Rooms from './pages/Rooms';
import Home from './pages/Home';
import ListingDetails from './pages/ListingDetails';
import MapPage from './pages/MapPage';
import Login from './pages/Login';
import Register from './pages/Register';
import MyReservations from './pages/MyReservations';
import MyListings from './pages/MyListings';
import Admin from './pages/Admin';
import About from './pages/About';
import Contact from './pages/Contact';
import Favorites from './pages/Favorites';
import Footer from './components/Footer';

function RequireRole({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8 text-center text-slate-500">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8 text-center text-slate-500">Loading…</p>;
  if (user) return <Navigate to="/" replace />;
  return children;
}

function Page({ children }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return <main key={pathname} className={`page-in w-full pb-16 ${pathname === '/' ? '' : 'pt-20'}`}>{children}</main>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Page>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/listing/:id" element={<ListingDetails />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/rooms" element={<Rooms />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
            <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
            <Route path="/reservations" element={<RequireRole role="student"><MyReservations /></RequireRole>} />
            <Route path="/my-listings" element={<RequireRole role="owner"><MyListings /></RequireRole>} />
            <Route path="/admin" element={<RequireRole role="admin"><Admin /></RequireRole>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Page>
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}
