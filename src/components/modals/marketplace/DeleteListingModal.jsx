import ConfirmModal from '@/components/modals/common/ConfirmModal';
import { useT } from '@/i18n';

const DeleteListingModal = ({ listing, deleting, onClose, onConfirm }) => {
  const t = useT();
  return (
  <ConfirmModal
    open={Boolean(listing)}
    title={t('dash.marketplace.deleteTitle')}
    description={
      listing ? (
        <p className="text-[14px] leading-relaxed text-[#64748B]">
          {t('dash.marketplace.deleteNamed', {
            title: listing.title || t('dash.marketplace.thisListing'),
          })}
        </p>
      ) : null
    }
    confirmLabel={t('dash.common.delete')}
    cancelLabel={t('dash.common.cancel')}
    confirmingLabel={t('dash.profile.deleting')}
    confirming={deleting}
    onClose={onClose}
    onConfirm={onConfirm}
  />
  );
};

export default DeleteListingModal;
