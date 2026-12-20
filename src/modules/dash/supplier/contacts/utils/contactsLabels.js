import {
  DEFAULT_COUNTRY,
  EMPTY_MESSAGES,
  FILTER,
  FILTERED_EMPTY_MESSAGES,
} from "../constant/constants";

export const plural = (total, word) => `${total} ${word}${total === 1 ? "" : "s"}`;

const counted = (t, one, other, total) =>
  t(total === 1 ? one : other, { count: total });

export const requestsToConfirmLabel = (total, t) =>
  t
    ? counted(t, "supplier.contacts.confirm_one", "supplier.contacts.confirm_other", total)
    : `${plural(total, "request")} to confirm`;

export const countLabel = (filter, total, t) => {
  if (t) {
    if (filter === FILTER.REQUESTS) return requestsToConfirmLabel(total, t);
    if (filter === FILTER.PENDING) {
      return counted(t, "supplier.contacts.sent_one", "supplier.contacts.sent_other", total);
    }
    if (filter === FILTER.CONNECTED) {
      return counted(t, "supplier.contacts.connections_one", "supplier.contacts.connections_other", total);
    }
    return counted(t, "supplier.contacts.members_one", "supplier.contacts.members_other", total);
  }
  if (filter === FILTER.REQUESTS) return requestsToConfirmLabel(total);
  if (filter === FILTER.PENDING) return `${plural(total, "request")} sent`;
  if (filter === FILTER.CONNECTED) return plural(total, "connection");
  return `${plural(total, "member")} found`;
};

export const statusLabel = ({ loading, filter, total }, t) =>
  loading ? (t ? t("supplier.contacts.loading") : "Loading…") : countLabel(filter, total, t);

export const emptyMessage = ({ filter, search, country }, t) => {
  const filtered = Boolean(search.trim() || country !== DEFAULT_COUNTRY);
  if (t) return t(filtered ? `supplier.contacts.filteredEmpty.${filter}` : `supplier.contacts.empty.${filter}`);
  return (filtered ? FILTERED_EMPTY_MESSAGES : EMPTY_MESSAGES)[filter];
};
