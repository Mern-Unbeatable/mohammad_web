import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { toast } from "react-hot-toast";
import Card from "@/components/ui/Card";
import { CardSkeleton } from "@/components/loader";
import PanelPage from "@/components/layout/PanelPage";
import {
  fetchSupplierNotifications,
  markSupplierNotificationRead,
  markAllSupplierNotificationsRead,
  clearNotificationsError,
  toNotificationListModel,
} from "@/features/dash/supplier/notifications";
import { resolveNotificationLink } from "@/features/messages";
import { CHAT_BASE_PATHS } from "@/features/messages/chatPaths";
import { uiText, useLocale, useT } from "@/i18n";
import { formatRelativeTime } from "@/shared/utils/dates/date";

const NotificationItem = ({ item, onMarkRead }) => {
  const t = useT();
  const { dateLocale } = useLocale();
  const Icon = item.icon;
  const time = item.raw?.createdAt
    ? formatRelativeTime(item.raw.createdAt, {
        locale: dateLocale,
        labels: {
          justNow: t("dash.time.justNow"),
          minAgo: (count) => t("dash.time.minAgo", { count }),
          hoursAgo: (count) => t(count === 1 ? "dash.time.hourOne" : "dash.time.hourOther", { count }),
          yesterday: t("dash.time.yesterday"),
          daysAgo: (count) => t("dash.time.daysAgo", { count }),
        },
      })
    : item.time;

  return (
    <button
      type="button"
      onClick={() => onMarkRead(item)}
      className="flex w-full items-start gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F9FAFB] sm:px-6"
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${item.iconClass}`}
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold leading-snug text-deep-blue">
          {item.title === "Notification" ? t("supplier.dashboard.notification") : item.title}
        </p>
        <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-[#64748B]">
          {item.subtitle}
        </p>
        <p className="mt-2 text-[12px] text-[#98A2B3]">{time}</p>
      </div>

      {item.unread ? (
        <span
          className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-primary"
          aria-label={t("supplier.notifications.unreadLabel")}
        />
      ) : null}
    </button>
  );
};

const SupplierNotificationsView = () => {
  const t = useT();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { notifications, loading, actionLoading, error, notificationsMeta } =
    useSelector((state) => state.supplierNotifications);

  useEffect(() => {
    dispatch(clearNotificationsError());
    dispatch(
      fetchSupplierNotifications({
        page: 1,
        pageSize: 30,
        sort: "desc",
      }),
    );
  }, [dispatch]);

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const items = useMemo(
    () => (notifications || []).map(toNotificationListModel).filter(Boolean),
    [notifications],
  );

  const handleMarkRead = async (item) => {
    if (item.unread) {
      await dispatch(markSupplierNotificationRead(item.id));
    }
    if (!item.link) return;
    const { to, failed } = await resolveNotificationLink(item.link, CHAT_BASE_PATHS.SUPPLIER);
    if (failed) toast.error(uiText("supplier.notifications.chatGone"));
    navigate(to);
  };

  const handleMarkAllRead = async () => {
    if (actionLoading) return;
    const result = await dispatch(markAllSupplierNotificationsRead());
    if (markAllSupplierNotificationsRead.fulfilled.match(result)) {
      toast.success(uiText("supplier.notifications.marked"));
    }
  };

  return (
    <PanelPage width="narrow">
      <Card>
        <div className="flex items-center justify-between gap-4 border-b border-[#E4E7EC] px-5 py-4 sm:px-6">
          <div>
            <h1 className="text-[22px] font-bold text-deep-blue sm:text-[24px]">
              {t("supplier.notifications.title")}
            </h1>
            {notificationsMeta?.unreadCount > 0 ? (
              <p className="mt-1 text-[12px] text-[#64748B]">
                {t("supplier.notifications.unread", { count: notificationsMeta.unreadCount })}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={actionLoading || !items.some((item) => item.unread)}
            className="shrink-0 rounded-lg border border-[#E4E7EC] px-3 py-1.5 text-[12px] font-semibold text-[#475467] hover:bg-[#F9FAFB] disabled:opacity-50"
          >
            {t("supplier.notifications.markAll")}
          </button>
        </div>

        {loading && !items.length ? (
          <CardSkeleton
            variant="notification"
            count={6}
            as="ul"
            className="divide-y divide-[#E4E7EC]"
          />
        ) : items.length ? (
          <ul className="divide-y divide-[#E4E7EC]">
            {items.map((item) => (
              <li key={item.id}>
                <NotificationItem item={item} onMarkRead={handleMarkRead} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="px-5 py-12 text-center sm:px-6">
            <p className="text-[14px] text-[#64748B]">{t("supplier.notifications.empty")}</p>
          </div>
        )}
      </Card>
    </PanelPage>
  );
};

export default SupplierNotificationsView;
