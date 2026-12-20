import { CreditCard, FileText, Megaphone } from "lucide-react";
import { InvoiceButtons, PaymentStatusBadge } from "@/components/payments";
import { formatDate } from "@/shared/utils/dates/date";

const KIND_ICON = {
  SUBSCRIPTION: CreditCard,
  ADVERTISEMENT: Megaphone,
  OTHER: FileText,
};

const KIND_KEYS = {
  SUBSCRIPTION: "supplier.payments.kinds.subscription",
  ADVERTISEMENT: "supplier.payments.kinds.advertisement",
  OTHER: "supplier.payments.kinds.invoice",
};

const STATUS_KEYS = {
  Paid: "supplier.payments.statuses.paid",
  Due: "supplier.payments.statuses.open",
  Failed: "supplier.payments.statuses.failed",
  Void: "supplier.payments.statuses.void",
  Uncollectible: "supplier.payments.statuses.uncollectible",
};

const KIND_TITLES = {
  Membership: "supplier.payments.kinds.subscription",
  Advertisement: "supplier.payments.kinds.advertisement",
  Invoice: "supplier.payments.kinds.invoice",
};

const KindCell = ({ row, t }) => {
  const Icon = KIND_ICON[row.kind] || FileText;
  return (
    <div className="flex items-center gap-2.5">
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
        <Icon className="h-3.5 w-3.5" strokeWidth={2} />
      </span>
      <span className="text-[13px] font-semibold text-deep-blue">
        {t(KIND_KEYS[row.kind] || "supplier.payments.kinds.invoice")}
      </span>
    </div>
  );
};

/** Supplier payments table columns; last column opens Stripe invoices. */
export const getPaymentColumns = ({ openingKey, onOpen, t, dateLocale }) => [
  { key: "kindLabel", header: t("supplier.payments.type"), render: (_value, row) => <KindCell row={row} t={t} /> },
  {
    key: "title",
    header: t("supplier.payments.description"),
    wrap: true,
    className: "min-w-[200px] max-w-[320px]",
    render: (value) => (KIND_TITLES[value] ? t(KIND_TITLES[value]) : value),
  },
  {
    key: "date",
    header: t("supplier.payments.date"),
    className: "font-semibold",
    render: (value, row) =>
      row.dateAt
        ? formatDate(row.dateAt, { format: "short", locale: dateLocale, fallback: value })
        : value,
  },
  { key: "invoiceNumber", header: t("supplier.payments.invoiceNumber"), render: (value) => value || "—" },
  { key: "amount", header: t("supplier.payments.amount"), className: "font-semibold" },
  {
    key: "statusLabel",
    header: t("supplier.payments.status"),
    render: (label, row) => (
      <PaymentStatusBadge
        label={STATUS_KEYS[label] ? t(STATUS_KEYS[label]) : label}
        tone={row.statusTone}
      />
    ),
  },
  {
    key: "id",
    header: t("supplier.payments.invoice"),
    render: (_id, row) =>
      row.hasInvoice || row.hasReceipt ? (
        <InvoiceButtons payment={row} openingKey={openingKey} onOpen={onOpen} />
      ) : (
        <span className="text-[12px] text-[#98A2B3]">—</span>
      ),
  },
];
