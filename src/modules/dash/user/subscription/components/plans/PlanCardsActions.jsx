import { Link } from 'react-router';
import { Loader2 } from 'lucide-react';
import { BANNER_TONE_CLASSES, PROFILE_PATH } from '../../constant/constants';

/**
 * Under the plan cards: the outcome notice of the last action, cancel and
 * billing buttons for the member's subscription, and the membership-ended note.
 */
const PlanCardsActions = ({
  notice,
  showCancel,
  onCancel,
  showBilling,
  billingOpening,
  onManageBilling,
  saving,
  membershipEnded,
}) => {
  if (!notice && !showCancel && !showBilling && !membershipEnded) return null;
  return (
    <div className="mt-6 rounded-2xl border border-[#E4E7EC] bg-white p-5">
      {notice ? (
        <div
          role={notice.tone === 'danger' ? 'alert' : 'status'}
          className={`rounded-lg border px-3 py-2 text-[13px] font-medium ${
            BANNER_TONE_CLASSES[notice.tone] || BANNER_TONE_CLASSES.danger
          }`}
        >
          <p>{notice.text}</p>
          {notice.link ? (
            <a
              href={notice.link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 inline-flex font-semibold underline underline-offset-2"
            >
              {notice.link.label}
            </a>
          ) : null}
        </div>
      ) : null}

      {membershipEnded ? (
        <p className="mt-3 text-[13px] text-[#64748B]">
          Your previous membership has ended. Choose a plan above to restore full access.
        </p>
      ) : null}

      {showCancel || showBilling ? (
        <div className={`flex flex-col gap-3 sm:flex-row ${notice || membershipEnded ? 'mt-4' : ''}`}>
          {showBilling ? (
            <button
              type="button"
              onClick={onManageBilling}
              disabled={saving}
              aria-busy={billingOpening || undefined}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E4E7EC] px-4 py-2.5 text-[13px] font-semibold text-[#475467] transition-colors hover:bg-[#F9FAFB] disabled:opacity-60"
            >
              {billingOpening ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {billingOpening ? 'Opening billing portal…' : 'Manage billing'}
            </button>
          ) : null}
          {showCancel ? (
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="rounded-lg border border-[#E4E7EC] px-4 py-2.5 text-[13px] font-semibold text-[#475467] transition-colors hover:bg-[#F9FAFB] disabled:opacity-60"
            >
              Cancel subscription
            </button>
          ) : null}
        </div>
      ) : null}

      <p className="mt-4 text-[12px] text-[#98A2B3]">
        Need help?{' '}
        <Link to={PROFILE_PATH} className="text-primary hover:underline">
          View subscription details on your profile
        </Link>
      </p>
    </div>
  );
};

export default PlanCardsActions;
