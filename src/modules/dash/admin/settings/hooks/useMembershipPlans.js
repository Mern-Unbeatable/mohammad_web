import { useCallback, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMembershipPlans } from '@/features/dash/admin/settings';
import { toMembershipPlanRows } from '../utils/membershipPlans';

/**
 * The membership plan catalogue as the backend sells it, for the read-only tab. It lives in the
 * store: plans loaded on an earlier visit show at once while a refresh runs in the background.
 */
export const useMembershipPlans = () => {
  const dispatch = useDispatch();
  const { plans, plansLoading, plansError } = useSelector((state) => state.adminSettings);

  const reload = useCallback(() => {
    dispatch(fetchMembershipPlans());
  }, [dispatch]);

  useEffect(() => {
    reload();
  }, [reload]);

  const rows = useMemo(() => toMembershipPlanRows(plans), [plans]);

  return {
    // Only the first load (nothing stored yet) shows a loader or an error.
    loading: plans === null && !plansError,
    error: plans === null ? plansError : null,
    refreshing: plansLoading && plans !== null,
    rows,
    reload,
  };
};
