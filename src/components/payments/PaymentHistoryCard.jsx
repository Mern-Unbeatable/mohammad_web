import { ChevronLeft, ChevronRight, CreditCard, FileText, Megaphone } from 'lucide-react';
import Card from '@/components/ui/Card';
import Skeleton from '@/components/loader/common/Skeleton';
import InvoiceButtons from './InvoiceButtons';
import PaymentStatusBadge from './PaymentStatusBadge';
import { useInvoiceOpener } from './useInvoiceOpener';
import { usePaymentHistory } from './usePaymentHistory';
import { knownLabel, useLocale, useT } from '@/i18n';
import { formatDate } from '@/shared/utils/dates/date';

const KIND_ICON = { SUBSCRIPTION: CreditCard, ADVERTISEMENT: Megaphone, OTHER: FileText };

const KIND_LABELS = new Set(['Membership', 'Advertisement', 'Invoice']);

function PaymentRow({ payment, compact, openingKey, onOpen }) {
  const t = useT();
  const { dateLocale } = useLocale();
  const Icon = KIND_ICON[payment.kind] || FileText;
  const date = payment.dateAt
    ? formatDate(payment.dateAt, { format: 'short', locale: dateLocale, fallback: payment.date })
    : payment.date;
  const periodFrom = payment.periodStart
    ? formatDate(payment.periodStart, { format: 'short', locale: dateLocale })
    : '';
  const periodTo = payment.periodEnd
    ? formatDate(payment.periodEnd, { format: 'short', locale: dateLocale })
    : '';
  const period = periodFrom && periodTo ? `${periodFrom} – ${periodTo}` : payment.period;
  const metaBits = [date, payment.invoiceNumber].filter(Boolean);
  const title = KIND_LABELS.has(payment.title)
    ? knownLabel(t, 'dash.profile.paymentKinds', payment.title)
    : payment.title;

  return (
    <li
      className={`flex flex-col gap-3 px-5 py-4 sm:px-6 ${
        compact ? '' : 'sm:flex-row sm:items-center sm:justify-between'
      }`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-[14px] font-semibold text-deep-blue" title={payment.title}>
              {title}
            </p>
            <PaymentStatusBadge
              label={knownLabel(t, 'dash.profile.paymentStatuses', payment.statusLabel)}
              tone={payment.statusTone}
            />
            {payment.kindLabel ? (
              <span className="rounded-full bg-[#F2F4F7] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#64748B]">
                {knownLabel(t, 'dash.profile.paymentKinds', payment.kindLabel)}
              </span>
            ) : null}
          </div>
          {metaBits.length ? (
            <p className="mt-1 text-[12px] text-[#64748B]">{metaBits.join(' · ')}</p>
          ) : null}
          {period ? (
            <p className="mt-0.5 text-[12px] text-[#98A2B3]">{period}</p>
          ) : null}
        </div>
      </div>

      <div
        className={`flex items-center justify-between gap-3 ${
          compact ? 'pl-12' : 'pl-12 sm:justify-end sm:pl-0'
        }`}
      >
        <p className="text-[15px] font-bold tabular-nums text-deep-blue">{payment.amount}</p>
        <InvoiceButtons payment={payment} openingKey={openingKey} onOpen={onOpen} />
      </div>
    </li>
  );
}

function LoadingRows({ count }) {
  const t = useT();
  return (
    <ul className="divide-y divide-[#EEF2F6]" aria-label={t('dash.profile.loadingPayments')}>
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="flex items-center gap-3 px-5 py-4 sm:px-6">
          <Skeleton rounded="full" className="h-9 w-9 shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-2/3" />
            <Skeleton tone="muted" className="h-3 w-1/3" />
          </div>
          <Skeleton className="h-4 w-16" />
        </li>
      ))}
    </ul>
  );
}

/**
 * Card listing payments with Stripe invoice / PDF / receipt buttons.
 * Defaults to the signed-in member's own history; pass `fetcher` + `params`
 * for an admin view of one member. `compact` stacks rows for narrow columns.
 */
const PaymentHistoryCard = ({
  title,
  subtitle,
  emptyMessage,
  fetcher,
  params,
  pageSize = 5,
  compact = false,
  className = '',
  id,
  hideHeader = false,
}) => {
  const t = useT();
  title ??= t('dash.profile.paymentHistory');
  subtitle ??= t('dash.profile.paymentHistoryHint');
  emptyMessage ??= t('dash.profile.noPaymentsShort');
  const history = usePaymentHistory({ fetcher, params, pageSize });
  const { open, openingKey } = useInvoiceOpener();
  const showRows = history.items.length > 0;

  return (
    <Card className={className} id={id}>
      {!hideHeader ? (
        <div className="border-b border-[#E4E7EC] px-5 py-4 sm:px-6">
          <h2 className="text-[16px] font-bold text-deep-blue">{title}</h2>
          {subtitle ? <p className="mt-1 text-[13px] text-[#64748B]">{subtitle}</p> : null}
        </div>
      ) : null}

      {history.error ? (
        <p className="mx-5 mt-4 rounded-lg border border-[#FEE4E2] bg-[#FFFBFA] px-4 py-3 text-[13px] text-[#B42318] sm:mx-6">
          {history.error}
        </p>
      ) : null}

      {history.loading && !showRows ? (
        <LoadingRows count={Math.min(pageSize, 3)} />
      ) : showRows ? (
        <ul
          className={`divide-y divide-[#EEF2F6] transition-opacity ${history.loading ? 'opacity-60' : ''}`}
          aria-busy={history.loading || undefined}
        >
          {history.items.map((payment) => (
            <PaymentRow
              key={payment.id}
              payment={payment}
              compact={compact}
              openingKey={openingKey}
              onOpen={open}
            />
          ))}
        </ul>
      ) : !history.error ? (
        <p className="px-5 py-10 text-center text-[14px] text-[#64748B] sm:px-6">{emptyMessage}</p>
      ) : null}

      {history.totalPages > 1 ? (
        <div className="flex items-center justify-between gap-3 border-t border-[#E4E7EC] px-5 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => history.setPage(history.page - 1)}
            disabled={history.page <= 1 || history.loading}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[13px] font-semibold text-deep-blue hover:bg-[#F9FAFB] disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            {t('dash.profile.newer')}
          </button>
          <span className="text-[12px] text-[#64748B]">
            {t('dash.profile.pageOf', { page: history.page, total: history.totalPages })}
          </span>
          <button
            type="button"
            onClick={() => history.setPage(history.page + 1)}
            disabled={history.page >= history.totalPages || history.loading}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[13px] font-semibold text-deep-blue hover:bg-[#F9FAFB] disabled:opacity-40"
          >
            {t('dash.profile.older')}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </Card>
  );
};

export default PaymentHistoryCard;
