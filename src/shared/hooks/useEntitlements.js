import { useCallback, useEffect } from 'react';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import {
  fetchEntitlements,
  selectEntitlementsSource,
} from '@/features/dash/user/subscriptions';

/**
 * The signed-in account's backend access decisions. Loads them on first use
 * and again whenever they are marked stale (subscription change, unexpected
 * 403). Every consumer shares one cached request — mounting many components
 * does not multiply API calls.
 */
export const useEntitlements = ({ enabled = true } = {}) => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state) => Boolean(state.auth?.isAuthenticated));
  const stale = useSelector((state) => Boolean(state.userSubscriptions?.entitlementsStale));
  const source = useSelector(selectEntitlementsSource, shallowEqual);
  const active = enabled && isAuthenticated;

  useEffect(() => {
    if (active) dispatch(fetchEntitlements());
  }, [active, stale, dispatch]);

  const refresh = useCallback(() => dispatch(fetchEntitlements({ force: true })), [dispatch]);

  return { ...source, refresh };
};

export default useEntitlements;
