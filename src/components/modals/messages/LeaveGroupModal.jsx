import { LogOut } from 'lucide-react';
import ConfirmModal from '@/components/modals/common/ConfirmModal';
import { useT } from '@/i18n';

const LeaveGroupModal = ({ open, confirming, onClose, onConfirm }) => {
  const t = useT();
  return (
    <ConfirmModal
      open={open}
      title={t('dash.messages.leaveTitle')}
      description={t('dash.messages.leaveBody')}
      confirmLabel={t('dash.messages.leave')}
      confirmingLabel={t('dash.messages.leaving')}
      cancelLabel={t('dash.common.cancel')}
      confirmIcon={LogOut}
      confirming={confirming}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
};

export default LeaveGroupModal;
