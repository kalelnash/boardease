import Modal from './Modal';
import ListingForm from './ListingForm';
import PhotoUpload from './PhotoUpload';
import { Images } from './icons';

// Owner create/edit modal. ListingForm handles validation + save (with its own
// confirm dialog). Photos live here only — they save IMMEDIATELY on upload/delete,
// independent of the form's Save/Cancel, which is why the note is shown.
export default function OwnerListingModal({ listing, onClose, onSaved, onPhotosChanged }) {
  const isEdit = !!listing;
  return (
    <Modal
      title={isEdit ? 'Edit listing' : 'New listing'}
      subtitle={isEdit ? listing.title : 'It goes live after admin review.'}
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <ListingForm
        listing={listing}
        onSaved={() => { onSaved?.(); onClose(); }}
      />
      {isEdit && (
        <div className="mt-6 rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
          <p className="flex items-center gap-2 text-sm font-bold text-navy-800 dark:text-navy-100">
            <Images size={16} className="text-brand-500" /> Photos
          </p>
          <div className="mt-3">
            <PhotoUpload listingId={listing.id} photos={listing.photos} onChanged={onPhotosChanged} />
          </div>
          <p className="mt-3 text-xs font-medium text-slate-400">
            Photo uploads and removals save immediately — closing or cancelling this window won't undo them.
          </p>
        </div>
      )}
    </Modal>
  );
}
