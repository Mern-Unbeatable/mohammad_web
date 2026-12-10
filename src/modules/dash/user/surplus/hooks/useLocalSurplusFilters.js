import { useEffect, useState } from 'react';
import { DEFAULT_KIND, DEFAULT_PRICING } from '../utils/surplusUrlFilters';
import { SEARCH_DEBOUNCE_MS } from '../constant/constants';

/** Search box and filters kept in component state (My surplus). */
export const useLocalSurplusFilters = () => {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [kind, setKind] = useState(DEFAULT_KIND);
  const [pricingType, setPricingType] = useState(DEFAULT_PRICING);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  return {
    query,
    setQuery,
    debouncedQuery,
    kind,
    setKind,
    pricingType,
    setPricingType,
    status,
    setStatus,
  };
};
