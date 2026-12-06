import { Loader2 } from 'lucide-react';

/** Footer action that opens the Stripe billing portal (payment method, invoices). */
const ManageBillingButton = ({ opening = false, disabled = false, onClick }) => (
  <div className="border-t border-[#E4E7EC] px-5 py-4 sm:px-6">
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-busy={opening || undefined}
      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#E4E7EC] px-4 py-2.5 text-[13px] font-semibold text-[#475467] transition-colors hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {opening ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {opening ? 'Opening billing portal…' : 'Manage billing'}
    </button>
  </div>
);

export default ManageBillingButton;
