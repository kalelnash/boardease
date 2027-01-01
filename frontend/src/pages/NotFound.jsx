import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-5 py-24 text-center">
      <p className="text-6xl font-extrabold text-brand-500">404</p>
      <h1 className="mt-2 text-2xl font-extrabold">Page not found</h1>
      <p className="mt-2 text-slate-500">The page you opened does not exist.</p>
      <Link to="/rooms" className="mt-6 inline-block rounded-xl bg-brand-500 px-6 py-3 font-bold text-white">Browse rooms</Link>
    </div>
  );
}
