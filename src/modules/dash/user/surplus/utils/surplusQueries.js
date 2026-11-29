import { kindToApi, pricingToApi } from '@/features/dash/user/surplus';
import { LISTINGS_PAGE_SIZE, PERSONAL_LISTINGS_PAGE_SIZE } from '../constant/constants';

const withFilters = (params, { query, kind, pricingType, expiringSoon, status }) => {
  const q = query?.trim();
  if (q) params.search = q;
  const kindApi = kindToApi(kind);
  if (kindApi) params.kind = kindApi;
  const pricingApi = pricingToApi(pricingType);
  if (pricingApi) params.pricingType = pricingApi;
  if (expiringSoon) params.expiringSoon = true;
  if (status) params.status = status;
  return params;
};

export const buildListingsQuery = ({ page, query, kind, pricingType, expiringSoon }) =>
  withFilters(
    { page, pageSize: LISTINGS_PAGE_SIZE },
    { query, kind, pricingType, expiringSoon },
  );

export const buildMineQuery = ({ query, kind, pricingType, status }) =>
  withFilters(
    { page: 1, pageSize: PERSONAL_LISTINGS_PAGE_SIZE, mine: true },
    { query, kind, pricingType, status },
  );
