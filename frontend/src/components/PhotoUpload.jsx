import { useRef, useState } from 'react';
import { api, photoUrl } from '../api';
import { useConfirm } from './ConfirmDialog';
import { toast } from '../lib/toast';
import { ImagePlus, Loader2, X } from './icons';

// Downscale photos before upload: max 1600px on the long side, JPEG q0.85.
// Phone photos are often 3-8MB; this keeps them ~200-500KB so uploads are
// fast and stay under server upload limits (PHP/InfinityFree).
function processImage(file) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      const MAX = 1600;
      const scale = Math.min(1, MAX / Math.max(img.width, img.height));
      if (scale === 1 && file.size < 400 * 1024) return resolve(file); // already small
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => resolve(blob || file),
        'image/jpeg',
        0.85
      );
    };
    img.onerror = () => { URL.revokeObjectURL(img.src); resolve(file); };
    img.src = URL.createObjectURL(file);
  });
}

export default function PhotoUpload({ listingId, photos, onChanged }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { confirm, dialog } = useConfirm();

  const upload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setBusy(true);
    setError('');
    try {
      for (const file of files) {
        const processed = await processImage(file);
        const out = processed instanceof Blob && processed.type === 'image/jpeg'
          ? new File([processed], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })
          : processed;
        const fd = new FormData();
        fd.append('listing_id', listingId);
        fd.append('photo', out);
        await api('listings/photos.php', { method: 'POST', formData: fd });
      }
      toast.success('Photos uploaded');
      onChanged?.();
    } catch (err) {
      toast.error('Upload failed');
      setError(err.message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const remove = async (photo) => {
    if (!(await confirm('Delete this photo?'))) return;
    try {
      await api('listings/photo_delete.php', { method: 'POST', body: { photo_id: photo.id } });
      toast.success('Photo deleted');
      onChanged?.();
    } catch (err) {
      toast.error('Delete failed');
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {photos?.map((p) => (
          <div key={p.id} className="group relative">
            <img src={photoUrl(p.path)} alt="" className="h-20 w-28 rounded-xl border border-slate-200 object-cover dark:border-slate-700" />
            <button
              onClick={() => remove(p)}
              aria-label="Delete photo"
              className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow-md transition hover:bg-red-600"
            >
              <X size={13} strokeWidth={3} />
            </button>
          </div>
        ))}
        <label className={`flex h-20 w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-brand-300 bg-brand-50 text-brand-600 transition hover:border-brand-500 hover:bg-brand-100 dark:border-brand-500/40 dark:bg-brand-500/10 dark:text-brand-300 ${busy ? 'pointer-events-none opacity-60' : ''}`}>
          {busy ? <Loader2 size={20} className="animate-spin" /> : <ImagePlus size={20} />}
          <span className="text-[11px] font-bold">{busy ? 'Uploading…' : 'Add photo'}</span>
          <input ref={inputRef} type="file" accept="image/jpeg,image/png" multiple onChange={upload} className="hidden" />
        </label>
        {!photos?.length && <p className="text-sm font-medium text-slate-400">No photos yet — add some so students trust your listing.</p>}
      </div>
      <p className="mt-2 text-xs font-medium text-slate-400">JPG or PNG, max 5MB each. Click the red × to remove a photo.</p>
      {error && <p className="mt-1 text-sm font-semibold text-red-600">{error}</p>}
      {dialog}
    </div>
  );
}
