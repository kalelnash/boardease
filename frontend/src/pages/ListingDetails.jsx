import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';
import ListingPageView from '../components/ListingPageView';
import { Loader2, ChevronLeft } from '../components/icons';

export default function ListingDetails() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setListing(null);
    setError('');
    api(`listings/show.php?id=${id}`)
      .then(setListing)
      .catch((e) => setError(e.status === 404 ? 'not-found' : e.message));
  }, [id]);

  if (error === 'not-found') {
    return (
      <div className="flex flex-col items-center justify-center px-5 py-24 text-center lg:px-[60px]">
        <p className="text-xl font-extrabold text-navy-900 dark:text-white">Listing not found</p>
        <p className="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">
          This listing may have been removed or is no longer available.
        </p>
        <Link to="/rooms" className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600">
          <ChevronLeft size={16} /> Back to rooms
        </Link>
      </div>
    );
  }
  if (error) {
    return <p className="px-5 py-12 text-center font-semibold text-red-600 lg:px-[60px]">{error}</p>;
  }
  if (!listing) {
    return (
      <p className="flex items-center justify-center gap-2 px-5 py-24 text-slate-500 lg:px-[60px]">
        <Loader2 size={18} className="animate-spin" /> Loading listing…
      </p>
    );
  }

  return <ListingPageView listing={listing} />;
}
