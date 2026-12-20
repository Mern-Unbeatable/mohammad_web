import {
  DEFAULT_COUNTRY,
  EMPTY_MESSAGES,
  FILTER,
  FILTERED_EMPTY_MESSAGES,
} from '../constant/constants';

export const plural = (total, word) => `${total} ${word}${total === 1 ? '' : 's'}`;

const counted = (t, one, other, total) =>
  t(total === 1 ? one : other, { count: total });

export const requestsToConfirmLabel = (total, t) =>
  t
    ? counted(t, 'dash.contacts.confirm_one', 'dash.contacts.confirm_other', total)
    : `${plural(total, 'request')} to confirm`;

export const countLabel = (filter, total, t) => {
  if (t) {
    if (filter === FILTER.REQUESTS) return requestsToConfirmLabel(total, t);
    if (filter === FILTER.PENDING) return counted(t, 'dash.contacts.sent_one', 'dash.contacts.sent_other', total);
    if (filter === FILTER.CONNECTED) {
      return counted(t, 'dash.contacts.connections_one', 'dash.contacts.connections_other', total);
    }
    return counted(t, 'dash.contacts.members_one', 'dash.contacts.members_other', total);
  }
  if (filter === FILTER.REQUESTS) return requestsToConfirmLabel(total);
  if (filter === FILTER.PENDING) return `${plural(total, 'request')} sent`;
  if (filter === FILTER.CONNECTED) return plural(total, 'connection');
  return `${plural(total, 'member')} found`;
};

/** Text above the grid: loading, unavailable, or the result count. */
export const statusLabel = ({ loading, error, filter, total }, t) => {
  if (loading) return t ? t('dash.contacts.loading') : 'Loading…';
  if (error) return t ? t('dash.contacts.unavailable') : 'Contacts unavailable';
  return countLabel(filter, total, t);
};

export const emptyMessage = ({ filter, search, country }, t) => {
  const filtered = Boolean(search.trim() || country !== DEFAULT_COUNTRY);
  if (t) return t(filtered ? `dash.contacts.emptyFiltered.${filter}` : `dash.contacts.empty.${filter}`);
  return (filtered ? FILTERED_EMPTY_MESSAGES : EMPTY_MESSAGES)[filter];
};
