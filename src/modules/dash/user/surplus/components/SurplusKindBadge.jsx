const kindBadgeClass = (kind) => {
  const key = String(kind || '').toUpperCase().replace(/\s+/g, '_');
  if (key === 'LOOKING_FOR' || kind === 'Looking For') {
    return 'bg-secondary text-primary';
  }
  return 'bg-[#FEF3C7] text-[#B45309]';
};

/** Offering / Looking For chip for surplus cards. */
const SurplusKindBadge = ({ kind, className = '' }) => {
  const label = kind || 'Offering';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${kindBadgeClass(label)} ${className}`}
    >
      {label}
    </span>
  );
};

export default SurplusKindBadge;
