import { useEffect, useMemo, useState } from 'react';
import { paymentsApi, toPaymentModel } from '@/features/payments';
import { uiText } from '@/i18n';

/**
 * Paged payment history. `fetcher` is `paymentsApi.getMyPayments` (own
 * history) or `paymentsApi.getAdminPayments` (admin); `params` are extra
 * query filters. Loading is derived from the request key, so the effect only
 * sets state once a response arrives.
 */
export function usePaymentHistory({
  fetcher = paymentsApi.getMyPayments,
  params = {},
  pageSize = 5,
} = {}) {
  const paramsKey = JSON.stringify(params);
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);

  // New filters start again at page 1.
  const [lastParamsKey, setLastParamsKey] = useState(paramsKey);
  if (lastParamsKey !== paramsKey) {
    setLastParamsKey(paramsKey);
    setPage(1);
  }

  const requestKey = `${paramsKey}|${page}|${pageSize}|${reloadToken}`;
  // The summary only depends on the filters (and reloads), not on the page being shown.
  const summaryKey = `${paramsKey}|${reloadToken}`;
  const [result, setResult] = useState({
    key: null,
    summaryKey: null,
    items: [],
    meta: null,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    fetcher({ ...JSON.parse(paramsKey), page, pageSize })
      .then(({ items, meta }) => {
        if (!cancelled) setResult({ key: requestKey, summaryKey, items, meta, error: null });
      })
      .catch((err) => {
        if (cancelled) return;
        setResult((prev) => ({
          ...prev,
          key: requestKey,
          summaryKey,
          error: paymentsApi.getApiErrorMessage(err, uiText('dash.profile.paymentLoadFailed')),
        }));
      });
    return () => {
      cancelled = true;
    };
  }, [fetcher, paramsKey, page, pageSize, requestKey, summaryKey]);

  const items = useMemo(() => {
    const seen = new Set();
    return result.items
      .map(toPaymentModel)
      .filter((payment) => {
        if (!payment?.id || seen.has(payment.id)) return false;
        seen.add(payment.id);
        return true;
      });
  }, [result.items]);

  return {
    items,
    loading: result.key !== requestKey,
    /** The summary / total shown belong to other filters (or none yet): paging alone does not set this. */
    summaryLoading: result.summaryKey !== summaryKey,
    error: result.error,
    page,
    setPage,
    total: result.meta?.total ?? 0,
    totalPages: result.meta?.totalPages ?? 1,
    summary: result.meta?.summary ?? null,
    reload: () => setReloadToken((token) => token + 1),
  };
}
