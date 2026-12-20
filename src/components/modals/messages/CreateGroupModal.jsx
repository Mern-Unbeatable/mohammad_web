import { useState } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import RecipientPicker from '@/modules/messages/components/recipients/RecipientPicker';
import { FormLabel, Input } from '@/components/form-controls';
import { useBodyScrollLock } from '@/shared/hooks/useBodyScrollLock';
import { useT } from '@/i18n';

const STEPS = { NAME: 'name', MEMBERS: 'members' };

const CreateGroupForm = ({
  onClose,
  onCreate,
  recipients,
  recipientsLoading,
  onSearchRecipients,
  submitting,
}) => {
  const t = useT();
  const [step, setStep] = useState(STEPS.NAME);
  const [groupName, setGroupName] = useState('');
  const [selected, setSelected] = useState([]);

  useBodyScrollLock();

  const nameReady = groupName.trim().length > 0;
  const canSubmit = nameReady && selected.length > 0 && !submitting;

  const handleBack = () => {
    if (step === STEPS.MEMBERS) {
      setStep(STEPS.NAME);
      return;
    }
    onClose();
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (!nameReady) return;
    setStep(STEPS.MEMBERS);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    const ok = await onCreate?.({ name: groupName.trim(), members: selected });
    if (ok !== false) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-white sm:max-w-[480px] sm:rounded-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-group-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center gap-3 border-b border-[#E4E7EC] px-5 py-4">
          <button
            type="button"
            onClick={handleBack}
            className="rounded-md p-1 text-[#64748B] hover:bg-[#F9FAFB]"
            aria-label={step === STEPS.MEMBERS ? t('dash.messages.backToGroupName') : t('dash.common.back')}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h2 id="create-group-title" className="text-[17px] font-bold text-deep-blue sm:text-[18px]">
            {step === STEPS.NAME
              ? t('dash.messages.createGroupTitle')
              : selected.length
                ? t('dash.messages.addMembersCount', { count: selected.length })
                : t('dash.messages.addMembersTitle')}
          </h2>
        </div>

        {step === STEPS.NAME ? (
          <form
            onSubmit={handleNext}
            className="overflow-y-auto px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
          >
            <FormLabel htmlFor="groupName">{t('dash.messages.groupName')}</FormLabel>
            <Input
              id="groupName"
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              maxLength={160}
              placeholder={t('dash.messages.groupNamePlaceholder')}
              required
              autoFocus
            />

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#E4E7EC] px-4 py-2.5 text-[13px] font-semibold text-[#475467] hover:bg-[#F9FAFB]"
              >
                {t('dash.common.cancel')}
              </button>
              <button
                type="submit"
                disabled={!nameReady}
                className="rounded-lg bg-primary px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#066BB0] disabled:opacity-60"
              >
                {t('dash.messages.next')}
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="overflow-y-auto  pb-[max(1.25rem,env(safe-area-inset-bottom))]"
          >
            <RecipientPicker
              multiple
              recipients={recipients}
              loading={recipientsLoading}
              selected={selected}
              onChange={setSelected}
              onSearch={onSearchRecipients}
            />

            <div className="mx-4 mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#E4E7EC] px-4 py-2.5 text-[13px] font-semibold text-[#475467] hover:bg-[#F9FAFB]"
              >
                {t('dash.common.cancel')}
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#066BB0] disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {t('dash.messages.createGroupSubmit')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

/** Form state resets on every open because the form remounts. */
const CreateGroupModal = ({ open, ...props }) =>
  open ? <CreateGroupForm {...props} /> : null;

export default CreateGroupModal;
