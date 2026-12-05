import { Receipt, X } from 'lucide-react';
import { PaymentHistoryCard } from '@/components/payments';
import { useBodyScrollLock } from '@/shared/hooks/useBodyScrollLock';

/**
 * Billing history in a dialog — same content as the subscription page footer.
 */
const BillingHistoryModal = ({ open, onClose }) => {
  useBodyScrollLock(open);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="billing-history-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E4E7EC] px-5 py-4">
          <div className="flex min-w-0 items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
              <Receipt className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0 pr-2">
              <h2
                id="billing-history-modal-title"
                className="text-[17px] font-bold text-deep-blue sm:text-[18px]"
              >
                Billing history
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[#64748B]">
                Invoices and receipts for your membership payments.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close billing history"
            className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F2F4F7]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <PaymentHistoryCard
            id="profile-billing-history"
            className="rounded-none border-0 shadow-none"
            hideHeader
            emptyMessage="No payments yet. Your first invoice will show up here after you subscribe."
          />
        </div>

        <div className="flex shrink-0 justify-end border-t border-[#E4E7EC] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#E4E7EC] bg-white px-4 py-2 text-[14px] font-semibold text-[#344054] hover:bg-[#F9FAFB]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default BillingHistoryModal;
