import { useState } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import ChatListingCard from '@/components/data-display/Messenger/ChatListingCard';
import RecipientPicker from '@/modules/messages/components/recipients/RecipientPicker';
import { FormLabel, Textarea } from '@/components/form-controls';
import { useBodyScrollLock } from '@/shared/hooks/useBodyScrollLock';
import { useT } from '@/i18n';

const STEPS = { USER: 'user', MESSAGE: 'message' };

const NewMessageForm = ({
  onClose,
  onSend,
  recipients,
  recipientsLoading,
  onSearchRecipients,
  initialRecipientId,
  listing = null,
  onRemoveListing,
  submitting,
}) => {
  const t = useT();
  const [step, setStep] = useState(initialRecipientId ? STEPS.MESSAGE : STEPS.USER);
  const [selected, setSelected] = useState(initialRecipientId ? [initialRecipientId] : []);
  const [message, setMessage] = useState('');

  useBodyScrollLock();

  const recipientId = selected[0] || '';
  const selectedUser = recipients.find((r) => r.id === recipientId);
  const listingId = listing && !listing.loading ? listing.id : undefined;
  const canSubmit =
    Boolean(recipientId) &&
    (message.trim().length > 0 || Boolean(listingId)) &&
    !listing?.loading &&
    !submitting;

  const handleBack = () => {
    if (step === STEPS.MESSAGE && !initialRecipientId) {
      setStep(STEPS.USER);
      return;
    }
    onClose();
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (!recipientId) return;
    setStep(STEPS.MESSAGE);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    const ok = await onSend?.({ recipientId, message: message.trim(), listingId });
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
        aria-labelledby="new-message-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center gap-3 border-b border-[#E4E7EC] px-5 py-4">
          <button
            type="button"
            onClick={handleBack}
            className="rounded-md p-1 text-[#64748B] hover:bg-[#F9FAFB]"
            aria-label={step === STEPS.MESSAGE && !initialRecipientId ? t('dash.messages.backToUsers') : t('dash.common.back')}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h2 id="new-message-title" className="min-w-0 truncate text-[17px] font-bold text-deep-blue sm:text-[18px]">
            {step === STEPS.USER
              ? t('dash.messages.selectUser')
              : selectedUser?.name
                ? t('dash.messages.messageUser', { name: selectedUser.name })
                : t('dash.messages.newMessage')}
          </h2>
        </div>

        {step === STEPS.USER ? (
          <form
            onSubmit={handleNext}
            className="overflow-y-auto pb-[max(1.25rem,env(safe-area-inset-bottom))]"
          >
            <div className="">
              <RecipientPicker
                recipients={recipients}
                loading={recipientsLoading}
                selected={selected}
                onChange={setSelected}
                onSearch={onSearchRecipients}
              />
            </div>

            <div className="mx-5 mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#E4E7EC] px-4 py-2.5 text-[13px] font-semibold text-[#475467] hover:bg-[#F9FAFB]"
              >
                {t('dash.common.cancel')}
              </button>
              <button
                type="submit"
                disabled={!recipientId}
                className="rounded-lg bg-primary px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#066BB0] disabled:opacity-60"
              >
                {t('dash.messages.next')}
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="overflow-y-auto px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
          >
            <FormLabel htmlFor="new-message-body">
              {t('dash.common.message')}{listing ? null : <span className="text-pink-light"> *</span>}
            </FormLabel>
            {listing ? (
              <ChatListingCard listing={listing} onRemove={onRemoveListing} className="mb-2" />
            ) : null}
            <Textarea
              id="new-message-body"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              maxLength={5000}
              placeholder={
                listing ? t('dash.messages.listingPlaceholder') : t('dash.conversation.writeMessage')
              }
              className="resize-y"
              required={!listing}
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
                disabled={!canSubmit}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-[13px] font-semibold text-white hover:bg-[#066BB0] disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {t('dash.common.sendMessage')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

/** Form state resets on every open because the form remounts. */
const NewMessageModal = ({ open, ...props }) =>
  open ? <NewMessageForm {...props} /> : null;

export default NewMessageModal;
