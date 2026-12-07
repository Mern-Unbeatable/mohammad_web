import { isValidElement } from 'react';
import { useFeatureAccess } from '@/shared/hooks/useFeatureAccess';
import FeatureLockedCard from './FeatureLockedCard';

/**
 * Action-level gate for one backend feature key.
 *
 * - allowed (or still loading / unknown) → `children`
 * - denied → `fallback`: `"card"` (subscription screen, default), `"hidden"`
 *   (render nothing), a React element, or a function receiving the access object.
 *
 * The backend still enforces access; this only avoids offering actions it would refuse.
 */
const FeatureGate = ({ feature, fallback = 'card', className = '', children }) => {
  const access = useFeatureAccess(feature);

  if (access.allowed) return children;
  if (fallback === 'hidden') return null;
  if (typeof fallback === 'function') return fallback(access);
  if (isValidElement(fallback)) return fallback;
  return <FeatureLockedCard copy={access.copy} className={className} />;
};

export default FeatureGate;
