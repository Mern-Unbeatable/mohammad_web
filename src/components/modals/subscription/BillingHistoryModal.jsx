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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="billing-history-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="relative flex items-start gap-3 border-b border-slate-100 px-6 pb-5 pt-6">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 ring-8 ring-slate-50">
            <Receipt className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1 pr-6">
            <h2
              id="billing-history-modal-title"
              className="text-lg font-semibold leading-snug tracking-tight text-slate-900"
            >
              Billing history
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Invoices and receipts for your membership payments.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close billing history"
            className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50/50">
          <PaymentHistoryCard
            id="profile-billing-history"
            className="rounded-none border-0 shadow-none"
            hideHeader
            emptyMessage="No payments yet. Your first invoice will show up here after you subscribe."
          />
        </div>

        {/* Footer */}
        <div className="flex shrink-0 justify-end border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default BillingHistoryModal;