/** Expiry highlight for surplus cards and detail views. */
const SurplusExpiryBadge = ({
  expiryLabel,
  isExpiringSoon,
  daysUntilExpiry,
  className = '',
}) => {
  if (!expiryLabel) return null;

  // >5 days left → green; ≤5 (or expired) → amber/gray
  const moreThanFive =
    daysUntilExpiry != null && daysUntilExpiry > 5;

  const tone = moreThanFive
    ? 'bg-green-secondary text-green-primary'
    : isExpiringSoon
      ? 'bg-[#FEF3C7] text-[#B45309]'
      : 'bg-[#F2F4F7] text-[#64748B]';

  return (
    <span
      className={`inline-flex max-w-full items-center justify-center rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${tone} ${className}`}
    >
      {expiryLabel}
    </span>
  );
};

export default SurplusExpiryBadge;
