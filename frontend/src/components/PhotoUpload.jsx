import { useRef, useState } from 'react';
import { api, photoUrl } from '../api';

export default function PhotoUpload({ listingId, photos, onChanged }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const upload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setBusy(true);
    setError('');
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.append('listing_id', listingId);
        fd.append('photo', file);
        await api('listings/photos.php', { method: 'POST', formData: fd });
      }
      onChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {photos?.map((p) => (
          <img key={p.id} src={photoUrl(p.path)} alt="" className="h-16 w-20 rounded-md object-cover" />
        ))}
        {!photos?.length && <p className="text-sm text-slate-400">No photos yet.</p>}
      </div>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png" multiple onChange={upload} className="mt-2 text-sm" />
      <p className="text-xs text-slate-400">JPG or PNG, max 5MB each.</p>
      {busy && <p className="text-sm text-slate-500">Uploading…</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
