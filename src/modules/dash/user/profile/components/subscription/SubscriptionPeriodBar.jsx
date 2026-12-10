import { Clock } from 'lucide-react';

/** Trial-style remaining-time bar for the subscription details card. */
const SubscriptionPeriodBar = ({ progress }) => {
  if (!progress) return null;

  const { left, total, remainingPercent, label } = progress;
  const caption =
    label === 'trial'
      ? `${left} of ${total} days remaining`
      : `${left} of ${total} days left in period`;

  return (
    <div className="border-t border-[#E4E7EC] px-5 py-4 sm:px-6">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[12px] font-medium text-[#64748B]">
          {label === 'trial' ? 'Trial time left' : 'Billing period'}
        </p>
        <span className="inline-flex items-center gap-1 text-[12px] text-[#64748B]">
          <Clock aria-hidden className="h-3.5 w-3.5" />
          {caption}
        </span>
      </div>
      <div
        className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#E4E7EC]"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={left}
        aria-label={caption}
      >
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${remainingPercent}%` }}
        />
      </div>
    </div>
  );
};

export default SubscriptionPeriodBar;
