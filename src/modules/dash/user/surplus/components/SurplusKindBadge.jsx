const kindMeta = (kind) => {
  const key = String(kind || '').toUpperCase().replace(/\s+/g, '_');
  if (key === 'LOOKING_FOR' || kind === 'Looking For') {
    return { label: 'Looking for', className: 'bg-secondary text-primary' };
  }
  return { label: 'Offering', className: 'bg-[#FEF3C7] text-[#B45309]' };
};

/** Diagonal corner ribbon for Offering / Looking For on image overlays. */
const SurplusKindBadge = ({ kind, className = '' }) => {
  if (!kind) return null;
  const { label, className: tone } = kindMeta(kind);
  return (
    <span
      className={`pointer-events-none absolute left-0 top-0 z-10 h-[7rem] w-[7rem] overflow-hidden ${className}`}
      aria-label={label}
    >
      <span
        className={`absolute left-[-35%] top-[22%] w-[140%] -rotate-45 py-1.5 text-center text-[11px] font-bold uppercase tracking-wide shadow-sm ${tone}`}
      >
        {label}
      </span>
    </span>
  );
};

export default SurplusKindBadge;
