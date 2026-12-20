import { useState } from 'react';
import { Check, Minus, Sparkles, Info, ChevronDown } from 'lucide-react';
import Card from '@/components/ui/Card';
import { useT } from '@/i18n';

const PERIODS = ['month', 'year'];

/** Comparison row keys (marketing table) → `pricing.comparison.rows.*`; unknown rows keep their label. */
const ROW_LABEL_KEYS = {
  'feed.professional': 'professionalFeed',
  'feed.participate': 'postsComments',
  'messaging.connections': 'connectionsMessaging',
  'surplus.use': 'surplus',
  'recruitment.browse': 'jobsBrowse',
  'events.training': 'eventsTraining',
  'marketplace.browse': 'marketplaceBrowse',
  'company.page': 'companyPage',
  'profile.verified': 'verifiedBadge',
  'recruitment.jobs': 'activeJobPosts',
  'marketplace.listings': 'activeListings',
  'sponsored.posts': 'sponsoredPosts',
  'featured.placement': 'featuredPlacement',
  'analytics.use': 'analytics',
  'sponsored.blog': 'sponsoredBlog',
};

const rowLabel = (row, t) =>
  ROW_LABEL_KEYS[row.key] ? t(`pricing.comparison.rows.${ROW_LABEL_KEYS[row.key]}`) : row.label;

/* ------------------------------------------------------------------ */
/* Small reusable pieces                                               */
/* ------------------------------------------------------------------ */

/** Rounded status badge with tooltip-friendly labeling */
const StatusIcon = ({ included, label }) => {
  const t = useT();
  const text =
    label ?? (included ? t('pricing.comparison.included') : t('pricing.comparison.notIncluded'));
  return (
    <span
      className={`inline-flex h-7 w-7 items-center justify-center rounded-full ring-1 ring-inset ${
        included
          ? 'bg-emerald-50 text-emerald-600 ring-emerald-200'
          : 'bg-slate-50 text-slate-300 ring-slate-200'
      }`}
      role="img"
      aria-label={text}
      title={text}
    >
      {included ? (
        <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
      ) : (
        <Minus className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
      )}
    </span>
  );
};

/** Feature cell — included / not included / paid add-on */
const FeatureCell = ({ value, label }) => {
  const t = useT();
  if (value === 'addon') {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-200"
        title={t('pricing.comparison.addonTitle')}
      >
        <Sparkles className="h-3 w-3" aria-hidden="true" />
        {t('pricing.comparison.addon')}
      </span>
    );
  }
  return <StatusIcon included={value === true} label={label} />;
};

/** Limit cell — not included / unlimited / N per period */
const Limit = ({ value, period = 'month', label }) => {
  const t = useT();
  return value === false ? (
    <StatusIcon included={false} label={label} />
  ) : (
    <span className="inline-flex items-baseline gap-0.5 text-[13px] font-semibold text-slate-700">
      {value === null ? (
        <span className="text-emerald-600">{t('pricing.comparison.unlimited')}</span>
      ) : (
        <>
          <span className="tabular-nums">{value}</span>
          <span className="text-[11px] font-normal text-slate-400">
            {PERIODS.includes(period) ? t(`pricing.comparison.per.${period}`) : `/${period}`}
          </span>
        </>
      )}
    </span>
  );
};

/** Tooltip-style info bubble for feature descriptions */
const FeatureLabel = ({ label, description }) => (
  <span className="group/label inline-flex items-center gap-1.5">
    <span>{label}</span>
    {description && (
      <span className="relative">
        <Info
          className="h-3.5 w-3.5 cursor-help text-slate-300 transition-colors group-hover/label:text-slate-500"
          aria-hidden="true"
        />
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 w-56 -translate-x-1/2 rounded-lg bg-slate-900 px-3 py-2 text-[11px] font-normal leading-relaxed text-white opacity-0 shadow-lg transition-opacity group-hover/label:opacity-100"
        >
          {description}
        </span>
      </span>
    )}
  </span>
);

/* ------------------------------------------------------------------ */
/* Desktop table                                                       */
/* ------------------------------------------------------------------ */

const DesktopTable = ({ tiers, groupedRows }) => {
  const t = useT();
  return (
  <div className="hidden md:block overflow-x-auto">
    <table className="w-full min-w-[640px] border-collapse text-left">
      <caption className="sr-only">{t('pricing.comparison.caption')}</caption>

      <thead>
        <tr className="border-b border-slate-200 bg-slate-50/80">
          <th
            scope="col"
            className="sticky left-0 z-20 bg-slate-50/80 px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 backdrop-blur-sm"
          >
            {t('pricing.comparison.title')}
          </th>
          {tiers.map((tier) => (
            <th
              key={tier.tier}
              scope="col"
              className={`relative px-5 py-4 text-center ${
                tier.recommended ? 'bg-emerald-50/60' : ''
              }`}
            >
              {tier.recommended && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                  {t('pricing.comparison.popular')}
                </span>
              )}
              <span className="text-[13px] font-bold text-slate-900">{tier.label}</span>
            </th>
          ))}
        </tr>
      </thead>

      <tbody>
        {groupedRows.map((group) => (
          <>
            {/* Group header row */}
            {group.title && (
              <tr key={`group-${group.title}`} className="bg-slate-50/50">
                <th
                  colSpan={tiers.length + 1}
                  scope="colgroup"
                  className="px-5 py-2 text-left text-[10.5px] font-bold uppercase tracking-widest text-slate-400"
                >
                  {group.title}
                </th>
              </tr>
            )}

            {group.rows.map((row) => (
              <tr
                key={`${row.kind}-${row.key}`}
                className="group border-b border-slate-100 last:border-b-0 transition-colors hover:bg-slate-50/50"
              >
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-white px-5 py-3.5 text-[13px] font-medium text-slate-600 group-hover:bg-slate-50/50"
                >
                  <FeatureLabel label={rowLabel(row, t)} description={row.description} />
                </th>
                {tiers.map((tier) => (
                  <td
                    key={tier.tier}
                    className={`px-5 py-3.5 text-center ${
                      tier.recommended ? 'bg-emerald-50/30' : ''
                    }`}
                  >
                    {row.kind === 'limit' ? (
                      <Limit value={row.cells[tier.tier]} period={row.period} />
                    ) : (
                      <FeatureCell value={row.cells[tier.tier]} />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </>
        ))}
      </tbody>
    </table>
  </div>
  );
};

/* ------------------------------------------------------------------ */
/* Mobile card view                                                    */
/* ------------------------------------------------------------------ */

const MobileCard = ({ tier, groupedRows }) => {
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <div
      className={`rounded-xl border ${
        tier.recommended ? 'border-emerald-300 ring-2 ring-emerald-100' : 'border-slate-200'
      } overflow-hidden bg-white`}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2">
          <span className="text-[14px] font-bold text-slate-900">{tier.label}</span>
          {tier.recommended && (
            <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              {t('pricing.comparison.popular')}
            </span>
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="divide-y divide-slate-100 border-t border-slate-100">
          {groupedRows.map((group) => (
            <div key={group.title ?? 'default'}>
              {group.title && (
                <div className="bg-slate-50/70 px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  {group.title}
                </div>
              )}
              {group.rows.map((row) => (
                <div
                  key={`${row.kind}-${row.key}`}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <span className="text-[12.5px] text-slate-600">
                    <FeatureLabel label={rowLabel(row, t)} description={row.description} />
                  </span>
                  <span className="shrink-0">
                    {row.kind === 'limit' ? (
                      <Limit value={row.cells[tier.tier]} period={row.period} />
                    ) : (
                      <FeatureCell value={row.cells[tier.tier]} />
                    )}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

/**
 * Feature-by-tier comparison.
 *
 * `rows` may be a flat array (legacy) or grouped:
 *   [{ title: 'Core', rows: [...] }, { title: 'Advanced', rows: [...] }]
 */
const PlanComparisonTable = ({ tiers, rows }) => {
  const t = useT();
  if (!rows?.length) return null;

  // Normalize flat rows -> grouped
  const groupedRows = Array.isArray(rows[0]?.rows)
    ? rows
    : [{ title: null, rows }];

  return (
    <Card className="mt-8 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="text-[15px] font-bold text-slate-900">{t('pricing.comparison.title')}</h2>
          <p className="mt-0.5 text-[12px] text-slate-500">
            {t('pricing.comparison.subtitle')}
          </p>
        </div>
      </div>

      {/* Desktop */}
      <DesktopTable tiers={tiers} groupedRows={groupedRows} />

      {/* Mobile */}
      <div className="flex flex-col gap-3 p-4 md:hidden">
        {tiers.map((tier) => (
          <MobileCard key={tier.tier} tier={tier} groupedRows={groupedRows} />
        ))}
      </div>
    </Card>
  );
};

export default PlanComparisonTable;
