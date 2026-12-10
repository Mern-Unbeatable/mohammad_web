import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { fetchMySubscription } from '@/features/dash/user/subscriptions';
import { runBillingPortal } from './runBillingPortal';

/**
 * Open the Stripe Customer Portal for the signed-in account.
 *
 * - `opening`: a session is being created or the browser is leaving for Stripe.
 * - `busy`: any subscription action (including this one) is running — use it to disable other buttons.
 * - `open()`: resolves with the `runBillingPortal` outcome; repeat calls while busy do nothing.
 *
 * Refusals are stored in `portalError` (the subscription page shows them next
 * to the plan button). Pass `toastRefusals` where there is no such notice.
 * Coming back with the browser's Back button restores this page from cache, so
 * the subscription is reloaded then; a normal return loads the page afresh.
 */
export function useBillingPortal({ toastRefusals = false } = {}) {
  const dispatch = useDispatch();
  const { saving, portalLoading } = useSelector((state) => state.userSubscriptions);
  const [redirecting, setRedirecting] = useState(false);
  const leftForPortal = useRef(false);

  useEffect(() => {
    const onPageShow = (event) => {
      if (!event.persisted || !leftForPortal.current) return;
      leftForPortal.current = false;
      setRedirecting(false);
      dispatch(fetchMySubscription());
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, [dispatch]);

  const open = async () => {
    if (saving || redirecting) return { status: 'skipped' };
    const outcome = await runBillingPortal({
      dispatch,
      redirect: (url) => {
        leftForPortal.current = true;
        setRedirecting(true);
        toast('Opening the Stripe billing portal…');
        window.location.assign(url);
      },
    });
    if (outcome.status === 'failed' && (!outcome.refused || toastRefusals)) toast.error(outcome.message);
    return outcome;
  };

  return {
    opening: portalLoading || redirecting,
    redirecting,
    busy: saving || redirecting,
    open,
  };
}
