import {
  SURPLUS_KIND_OPTIONS,
  SURPLUS_PRICING_OPTIONS,
} from '@/features/dash/user/surplus';
import {
  SEARCH_PARAM,
  createUrlFilters,
  parseOptionParam,
  parseSearchParam,
} from '@/shared/utils/urlFilters';

export const KIND_PARAM = 'kind';
export const PRICING_PARAM = 'pricing';
export const EXPIRING_SOON_PARAM = 'expiringSoon';

export const DEFAULT_KIND = SURPLUS_KIND_OPTIONS[0];
export const DEFAULT_PRICING = SURPLUS_PRICING_OPTIONS[0];

export const parseKindParam = (value) =>
  parseOptionParam(value, SURPLUS_KIND_OPTIONS, DEFAULT_KIND);

export const parsePricingParam = (value) =>
  parseOptionParam(value, SURPLUS_PRICING_OPTIONS, DEFAULT_PRICING);

export const parseExpiringSoonParam = (value) =>
  value === '1' || value === 'true' ? '1' : '';

export const surplusFilters = createUrlFilters({
  [KIND_PARAM]: { parse: parseKindParam, fallback: DEFAULT_KIND },
  [PRICING_PARAM]: { parse: parsePricingParam, fallback: DEFAULT_PRICING },
  [EXPIRING_SOON_PARAM]: { parse: parseExpiringSoonParam, fallback: '' },
  [SEARCH_PARAM]: { parse: parseSearchParam, fallback: '' },
});
