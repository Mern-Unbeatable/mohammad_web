import { useUnreadMessages } from '@/features/messages';
import {
  fetchUserUnreadNotificationCount,
  selectUserUnreadNotificationCount,
} from '@/features/dash/user/notifications';
import { fetchPendingRequestCount, selectPendingRequestCount } from '@/features/dash/user/contacts';
import { fetchNewApplicationCounts, selectNewApplicationTotal } from '@/features/dash/user/recruitment';
import { useNotificationBadge } from '@/shared/hooks/useNotificationBadge';
import { buildNavBadges } from '@/shared/utils/nav/badges';
import { useT } from '@/i18n';

const userNotificationBadge = {
  fetchCount: fetchUserUnreadNotificationCount,
  selectCount: selectUserUnreadNotificationCount,
};

// Connection requests create a notification, so the same realtime events apply.
const pendingRequestsBadge = {
  fetchCount: fetchPendingRequestCount,
  selectCount: selectPendingRequestCount,
};

// Applying to a job notifies its owner, so this refreshes on the same events.
const newApplicationsBadge = {
  fetchCount: fetchNewApplicationCounts,
  selectCount: selectNewApplicationTotal,
};

/**
 * Live counts for the navbar. Also keeps the notification and request counts
 * fresh for `MobileBottomNav`, which only reads them from the store.
 */
const badgeText = (t, count, one, other) => t(count === 1 ? one : other, { count });

export function useNavBadges() {
  const t = useT();
  const { conversations: unreadChats } = useUnreadMessages();
  const unreadNotifications = useNotificationBadge(userNotificationBadge);
  const pendingRequests = useNotificationBadge(pendingRequestsBadge);
  const newApplications = useNotificationBadge(newApplicationsBadge);
  const badges = buildNavBadges({
    pendingRequests,
    newApplications,
    unreadChats,
    unreadNotifications,
  });
  badges.contacts.label = badgeText(t, pendingRequests, 'dash.badges.pendingOne', 'dash.badges.pendingOther');
  badges.recruitment.label = badgeText(t, newApplications, 'dash.badges.jobsOne', 'dash.badges.jobsOther');
  badges.messages.label = badgeText(t, unreadChats, 'dash.badges.chatsOne', 'dash.badges.chatsOther');
  badges.notifications.label = badgeText(t, unreadNotifications, 'dash.badges.notesOne', 'dash.badges.notesOther');

  return {
    badges,
    unreadChats,
    badgeFor: (id) => badges[id]?.count ?? 0,
    badgeLabelFor: (id) => badges[id]?.label,
  };
}
