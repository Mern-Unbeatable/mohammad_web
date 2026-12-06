import { useCallback, useEffect, useState } from 'react';
import { settingsApi } from '@/features/dash/admin/settings';
import { toMembershipPlanRows } from '../utils/membershipPlans';

const fetchRows = async () => {
  try {
    const plans = await settingsApi.getMembershipPlans();
    return { loading: false, error: null, rows: toMembershipPlanRows(plans) };
  } catch (err) {
    return {
      loading: false,
      error: settingsApi.getApiErrorMessage(err, 'Could not load membership plans'),
      rows: [],
    };
  }
};

/** The membership plan catalogue as the backend sells it, for the read-only summary. */
export const useMembershipPlans = () => {
  const [state, setState] = useState({ loading: true, error: null, rows: [] });

  useEffect(() => {
    let active = true;
    void fetchRows().then((next) => {
      if (active) setState(next);
    });
    return () => {
      active = false;
    };
  }, []);

  const reload = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    setState(await fetchRows());
  }, []);

  return { ...state, reload };
};
