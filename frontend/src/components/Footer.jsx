import { Link } from 'react-router-dom';
import { Home as HomeIcon, MapPin, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-lagoon-100 bg-lagoon-950 text-lagoon-100">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="flex items-center gap-2 font-display text-xl font-semibold text-white">
            <HomeIcon size={20} className="text-coral-400" /> BoardEase
          </p>
          <p className="mt-2 max-w-xs text-sm text-lagoon-200">
            Verified boarding houses in Tupi, South Cotabato — so students
            find a real home, not a scam listing.
          </p>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold text-white">Explore</p>
          <ul className="space-y-1.5 text-lagoon-200">
            <li><Link to="/" className="hover:text-coral-300">Browse listings</Link></li>
            <li><Link to="/map" className="hover:text-coral-300">Map view</Link></li>
            <li><Link to="/register" className="hover:text-coral-300">Create an account</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="mb-2 font-semibold text-white">For owners</p>
          <ul className="space-y-1.5 text-lagoon-200">
            <li className="flex items-center gap-1.5"><MapPin size={14} className="text-coral-400" /> List your boarding house</li>
            <li className="flex items-center gap-1.5"><ShieldCheck size={14} className="text-coral-400" /> Admin-verified listings only</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-lagoon-800 py-4 text-center text-xs text-lagoon-300">
        BoardEase · Tupi, South Cotabato
      </div>
    </footer>
  );
}
