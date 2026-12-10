import { BANNER_TONE_CLASSES } from '../../constant/constants';

/**
 * Under the plan cards: the outcome of the last action and the membership-ended
 * note, as plain text. No box, no buttons (cancel and billing live elsewhere).
 */
const PlanCardsNotice = ({ notice, membershipEnded }) => {
  if (!notice && !membershipEnded) return null;
  return (
    <div className="mt-6 space-y-3">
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
        <p className="text-center text-[13px] text-[#64748B]">
          Your previous membership has ended. Choose a plan above to restore full access.
        </p>
      ) : null}
    </div>
  );
};

export default PlanCardsNotice;
