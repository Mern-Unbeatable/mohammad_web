import ConfirmModal from '@/components/modals/common/ConfirmModal';
import { useT } from '@/i18n';

const DeleteMessageModal = ({ open, onClose, onConfirm }) => {
  const t = useT();
  return (
    <ConfirmModal
      open={open}
      title={t('dash.messages.deleteTitle')}
      description={t('dash.messages.deleteBody')}
      confirmLabel={t('dash.common.delete')}
      cancelLabel={t('dash.common.cancel')}
      confirmingLabel={t('dash.profile.deleting')}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
};

export default DeleteMessageModal;
