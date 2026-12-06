/** Footer action: red "Cancel Subscription", or a muted state once cancellation is scheduled. */
const CancelSubscriptionButton = ({ scheduled = false, disabled = false, onClick }) => (
  <div className="border-t border-[#E4E7EC] px-5 py-4 sm:px-6">
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[13px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        scheduled
          ? 'border border-[#E4E7EC] text-[#64748B] hover:bg-[#F9FAFB]'
          : 'border border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
      }`}
    >
      {scheduled ? 'Cancellation scheduled' : 'Cancel Subscription'}
    </button>
  </div>
);

export default CancelSubscriptionButton;
