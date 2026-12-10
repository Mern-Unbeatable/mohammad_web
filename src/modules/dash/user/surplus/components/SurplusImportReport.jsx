import { AlertCircle, CheckCircle2, Copy, X } from 'lucide-react';

const friendlyError = (err) => {
  const code = String(err?.code || '').toUpperCase();
  const ref = err?.reference ? String(err.reference) : '';
  if (code === 'DUPLICATE') {
    return {
      title: 'Already in your listings',
      detail: ref
        ? `Reference ${ref} was skipped because it already exists.`
        : 'This supplier reference already exists and was skipped.',
      tone: 'duplicate',
    };
  }
  return {
    title: 'Could not import this row',
    detail: err?.message || 'The row data was invalid.',
    tone: 'invalid',
  };
};

const Stat = ({ label, value, tone }) => {
  const tones = {
    success: 'border-green-primary/20 bg-green-secondary text-green-primary',
    warn: 'border-amber-200 bg-amber-50 text-amber-800',
    danger: 'border-red-200 bg-red-50 text-red-700',
    muted: 'border-[#E4E7EC] bg-white text-[#475467]',
  };
  return (
    <div className={`rounded-lg border px-3 py-2.5 ${tones[tone] || tones.muted}`}>
      <p className="text-[11px] font-semibold uppercase tracking-wide opacity-80">{label}</p>
      <p className="mt-0.5 text-[20px] font-bold tabular-nums leading-none">{value}</p>
    </div>
  );
};

/**
 * Structured, friendly summary after surplus Excel/CSV import.
 */
const SurplusImportReport = ({ report, onDismiss }) => {
  if (!report) return null;

  const created = report.created ?? 0;
  const duplicates = report.skippedDuplicates ?? 0;
  const invalid = report.invalid ?? 0;
  const errors = Array.isArray(report.errors) ? report.errors : [];
  const hasIssues = duplicates > 0 || invalid > 0 || errors.length > 0;
  const allGood = created > 0 && !hasIssues;

  const duplicatesList = errors.filter((e) => String(e.code).toUpperCase() === 'DUPLICATE');
  const invalidList = errors.filter((e) => String(e.code).toUpperCase() !== 'DUPLICATE');

  return (
    <div
      className={`mt-4 overflow-hidden rounded-xl border ${
        allGood
          ? 'border-green-primary/25 bg-green-secondary/40'
          : hasIssues
            ? 'border-amber-200 bg-amber-50/50'
            : 'border-[#E4E7EC] bg-[#F9FAFB]'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-3 border-b border-black/5 px-4 py-3">
        <div className="flex min-w-0 items-start gap-2.5">
          {allGood ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-primary" aria-hidden />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden />
          )}
          <div className="min-w-0">
            <h3 className="text-[15px] font-bold text-deep-blue">
              {allGood
                ? 'Import complete'
                : created > 0
                  ? 'Import finished with some skips'
                  : 'Nothing was imported'}
            </h3>
            <p className="mt-0.5 text-[13px] text-[#64748B]">
              {allGood
                ? `${created} listing${created === 1 ? '' : 's'} added to My listings.`
                : created > 0
                  ? `${created} added. Review the skips below — duplicates and invalid rows were not created.`
                  : 'Fix the rows below and import again. Existing references are never overwritten.'}
            </p>
          </div>
        </div>
        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss import report"
            className="rounded-md p-1.5 text-[#64748B] hover:bg-white/80"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-3 gap-2 px-4 py-3">
        <Stat label="Created" value={created} tone="success" />
        <Stat label="Duplicates skipped" value={duplicates} tone={duplicates ? 'warn' : 'muted'} />
        <Stat label="Invalid rows" value={invalid} tone={invalid ? 'danger' : 'muted'} />
      </div>

      {duplicatesList.length > 0 ? (
        <div className="border-t border-black/5 px-4 py-3">
          <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-amber-800">
            <Copy className="h-3.5 w-3.5" aria-hidden />
            Duplicates (already in your lab)
          </p>
          <ul className="max-h-36 space-y-2 overflow-y-auto">
            {duplicatesList.slice(0, 30).map((err, i) => {
              const copy = friendlyError(err);
              return (
                <li
                  key={`dup-${err.row}-${err.reference}-${i}`}
                  className="rounded-lg border border-amber-200/80 bg-white px-3 py-2"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900">
                      Row {err.row || '—'}
                    </span>
                    {err.reference ? (
                      <span className="font-mono text-[11px] text-[#475467]">{err.reference}</span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[12px] font-semibold text-deep-blue">{copy.title}</p>
                  <p className="text-[12px] text-[#64748B]">{copy.detail}</p>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {invalidList.length > 0 ? (
        <div className="border-t border-black/5 px-4 py-3">
          <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-red-700">
            <AlertCircle className="h-3.5 w-3.5" aria-hidden />
            Invalid rows
          </p>
          <ul className="max-h-36 space-y-2 overflow-y-auto">
            {invalidList.slice(0, 30).map((err, i) => {
              const copy = friendlyError(err);
              return (
                <li
                  key={`inv-${err.row}-${err.reference}-${i}`}
                  className="rounded-lg border border-red-100 bg-white px-3 py-2"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-red-50 px-1.5 py-0.5 text-[11px] font-semibold text-red-700">
                      Row {err.row || '—'}
                    </span>
                    {err.reference ? (
                      <span className="font-mono text-[11px] text-[#475467]">{err.reference}</span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[12px] font-semibold text-deep-blue">{copy.title}</p>
                  <p className="text-[12px] text-[#64748B]">{copy.detail}</p>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
};

export default SurplusImportReport;
