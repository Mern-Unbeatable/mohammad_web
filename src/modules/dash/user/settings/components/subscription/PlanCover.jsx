import { planCover } from "../../utils/plan";

/** Banner above the subscription card, coloured by the member's current tier. */
const PlanCover = ({ subscription }) => {
  const cover = planCover(subscription);
  const { Icon } = cover;

  return (
    <div
      data-testid="plan-cover"
      className={`relative flex items-center gap-4 overflow-hidden rounded-xl bg-gradient-to-br ${cover.gradient} px-5 py-6 text-white sm:px-6 sm:py-7`}
    >
      <span
        className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10"
        aria-hidden
      />
      <span
        className="pointer-events-none absolute -bottom-16 right-16 h-36 w-36 rounded-full bg-white/10"
        aria-hidden
      />

      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/20">
        <Icon className="h-6 w-6" aria-hidden />
      </span>

      <div className="relative min-w-0 flex-1">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-white/80">
          Your plan
        </p>
        <h2 className="truncate text-[20px] font-bold leading-tight sm:text-[22px]">
          {cover.title}
        </h2>
        <p className="mt-0.5 text-[13px] text-white/85">{cover.subtitle}</p>
      </div>

      {cover.status && (
        <span className="relative shrink-0 rounded-full bg-white/20 px-3 py-1 text-[12px] font-semibold">
          {cover.status}
        </span>
      )}
    </div>
  );
};

export default PlanCover;
