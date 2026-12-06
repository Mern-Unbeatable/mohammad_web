/** Footer action while a cancellation is scheduled and can be undone. */
const ResumeSubscriptionButton = ({ disabled = false, onClick }) => (
  <div className="border-t border-[#E4E7EC] px-5 py-4 sm:px-6">
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-primary px-4 py-2.5 text-[13px] font-semibold text-primary transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
    >
      Resume subscription
    </button>
  </div>
);

export default ResumeSubscriptionButton;
