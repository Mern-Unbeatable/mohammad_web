/** Map API conversations / messages onto the Messenger UI models. */
import { stripFormatting } from "./messageFormat";
import { formatDate, toDate } from "@/shared/utils/dates/date";
import { callMessageSummary } from "@/features/calls/callHistory";

const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/** 12-hour clock without the space: 9:05AM, 12:00PM. French and Dutch use a 24-hour clock. */
const clockTime = (date, locale, dateLocale) => {
  if (locale && locale !== "en" && dateLocale) {
    return date.toLocaleTimeString(dateLocale, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }
  return date
    .toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
    .replace(/\s/g, "");
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const startOfDay = (date) => {
  const day = new Date(date);
  day.setHours(0, 0, 0, 0);
  return day;
};

/** Short relative label for conversation lists: 12:00PM, 1d, 1 week, 3 weeks, 1y. */
export function formatMessageTime(value, now = new Date(), options = {}) {
  const date = toDate(value);
  if (!date) return "";

  const days = Math.max(
    0,
    Math.round((startOfDay(now) - startOfDay(date)) / MS_PER_DAY),
  );
  const { t, locale, dateLocale } = options;
  if (days === 0) return clockTime(date, locale, dateLocale);
  if (days < 7) return t ? t("dash.messages.daysShort", { count: days }) : `${days}d`;
  if (days < 365) {
    const weeks = Math.floor(days / 7);
    if (t) return t(weeks === 1 ? "dash.messages.weekOne" : "dash.messages.weekOther", { count: weeks });
    return `${weeks} ${weeks === 1 ? "week" : "weeks"}`;
  }
  const years = Math.floor(days / 365);
  if (t) return t(years === 1 ? "dash.messages.yearOne" : "dash.messages.yearOther", { count: years });
  return `${years}y`;
}

/** Day part of a bubble label: Yesterday, Mon, Sep 3, Sep 3, 2025. */
const bubbleDayLabel = (date, now, options = {}) => {
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(date, yesterday)) return options.t ? options.t("dash.time.yesterday") : "Yesterday";

  const dateLocale = options.locale && options.locale !== "en" ? options.dateLocale : "en-US";
  const sixDaysAgo = new Date(now);
  sixDaysAgo.setHours(0, 0, 0, 0);
  sixDaysAgo.setDate(sixDaysAgo.getDate() - 6);
  if (date >= sixDaysAgo) {
    return date.toLocaleDateString(dateLocale || "en-US", { weekday: "short" });
  }

  return date.toLocaleDateString(dateLocale || "en-US", {
    month: "short",
    day: "numeric",
    ...(date.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }),
  });
};

/** Label under a message bubble: clock time today, otherwise day + time. */
export function formatBubbleTime(value, now = new Date(), options = {}) {
  const date = toDate(value);
  if (!date) return "";
  const clock = clockTime(date, options.locale, options.dateLocale);
  if (sameDay(date, now)) return clock;
  return `${bubbleDayLabel(date, now, options)} ${clock}`;
}

export function attachmentSummary(attachments = []) {
  if (!attachments.length) return "";
  return attachments.length === 1
    ? "Sent an attachment"
    : `Sent ${attachments.length} attachments`;
}

export const isImageAttachment = (attachment) =>
  String(attachment?.mimeType || "").startsWith("image/");

/** Conversation-list preview for a message (mirrors server `previewOf`). */
export function messagePreview(message) {
  if (!message) return "";
  if (message.type === "CALL") return "Voice call";
  return (
    stripFormatting(message.body) ||
    attachmentSummary(message.attachments) ||
    (message.listing ? "Shared a listing" : "")
  );
}

const LISTING_STATUS_LABEL = { SOLD: "Sold", REMOVED: "No longer listed" };

const priceFormatter = new Intl.NumberFormat("en-BE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

/**
 * Listing card shown in the composer and inside messages. Accepts a message's
 * `listing` or a marketplace API listing (same id/title/price/image/status keys).
 */
export function toChatListingModel(listing) {
  if (!listing?.id) return null;
  const isSurplus =
    listing.source === "surplus" ||
    Boolean(listing.kind) ||
    Boolean(listing.pricingType);
  const status = listing.status || "ACTIVE";
  const priceNum = Number(listing.price);
  const price =
    listing.pricingType === "FREE" || listing.price == null || listing.price === ""
      ? isSurplus
        ? "Free"
        : ""
      : Number.isFinite(priceNum)
        ? priceFormatter.format(priceNum)
        : "";
  return {
    id: listing.id,
    title: listing.title || (isSurplus ? "Surplus listing" : "Marketplace listing"),
    price,
    image: listing.image || listing.imageUrl || listing.images?.[0] || null,
    status,
    available: status === "ACTIVE",
    statusLabel: LISTING_STATUS_LABEL[status] || null,
    source: isSurplus ? "surplus" : "marketplace",
  };
}

export function toConversationModel(
  conversation,
  { onlineUserIds, currentUserId, locale, dateLocale, t } = {},
) {
  if (!conversation?.id) return null;
  const isOnline = (id) => Boolean(id && onlineUserIds?.has?.(id));
  // A group counts as online when any other member is.
  const online = conversation.isGroup
    ? (conversation.participants || []).some(
        (member) => member?.id !== currentUserId && isOnline(member?.id),
      )
    : isOnline(conversation.otherUserId);

  return {
    id: conversation.id,
    isGroup: Boolean(conversation.isGroup),
    name: conversation.name || (t ? t("dash.messages.conversationFallback") : "Conversation"),
    subtitle: conversation.subtitle || null,
    initials: conversation.initials || "?",
    avatar: conversation.avatar || null,
    preview: stripFormatting(conversation.preview),
    time: formatMessageTime(conversation.time, new Date(), { locale, dateLocale, t }),
    unread: conversation.unreadCount ?? 0,
    otherUserId: conversation.otherUserId || null,
    isAdmin: !conversation.isGroup && conversation.otherUserRole === "ADMIN",
    myRole: conversation.myRole || null,
    participants: Array.isArray(conversation.participants)
      ? conversation.participants
      : [],
    online,
  };
}

/** Date and time under a group activity notice: "Oct 18, 2026 · 11:37". */
export function formatEventTime(value, options = {}) {
  const date = toDate(value);
  if (!date) return "";
  const localized = options.locale && options.locale !== "en" && options.dateLocale;
  const day = formatDate(date, {
    format: "short",
    ...(localized ? { locale: options.dateLocale } : {}),
  });
  return `${day} · ${clockTime(date, options.locale, options.dateLocale)}`;
}

/** "Anna", "Anna and Ben", "Anna, Ben and Cara", "Anna, Ben and 3 others" (mirrors the server). */
export function joinNames(names, max = 3) {
  if (names.length <= 1) return names[0] ?? "";
  if (names.length <= max) {
    return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  }
  return `${names.slice(0, max - 1).join(", ")} and ${names.length - (max - 1)} others`;
}

const NOTICE_WORDS = {
  fr: { and: " et ", others: (count) => `${count} autres`, you: "Vous", youLower: "vous", someone: "Quelqu'un", member: "un membre" },
  nl: { and: " en ", others: (count) => `${count} anderen`, you: "Je", youLower: "je", someone: "Iemand", member: "een lid" },
};

/** `joinNames` over notice parts, keeping each person as its own part so it can be linked. */
function joinNameParts(people, max = 3, locale = "en") {
  if (people.length <= 1) return people;
  const words = NOTICE_WORDS[locale];
  const head = people.length <= max ? people.slice(0, -1) : people.slice(0, max - 1);
  const last =
    people.length <= max
      ? people[people.length - 1]
      : words
        ? words.others(people.length - (max - 1))
        : `${people.length - (max - 1)} others`;
  return [...head.flatMap((person, index) => (index ? [", ", person] : [person])), words ? words.and : " and ", last];
}

/**
 * Group activity notice from the viewer's point of view, split into parts: plain strings and
 * `{ text, userId }` for other people's names (the viewer is a plain "You"/"you").
 */
export function systemMessageParts(message, currentUserId, locale = "en") {
  const event = message?.event || {};
  const isViewer = (id) => Boolean(currentUserId) && id === currentUserId;
  const words = NOTICE_WORDS[locale];
  const viewerActed = isViewer(message?.senderId);
  const actor = viewerActed
    ? words?.you || "You"
    : message?.sender
      ? { text: message.sender, userId: message.senderId || null }
      : words?.someone || "Someone";
  const targetPeople = (event.targetIds || []).map((id, index) => {
    if (isViewer(id)) return words?.youLower || "you";
    const name = event.targetNames?.[index];
    return name ? { text: name, userId: id } : words?.member || "a member";
  });
  const targets = joinNameParts(targetPeople, 3, locale);
  const onlyYou = targetPeople.length === 1 && targetPeople[0] === (words?.youLower || "you");
  const groupName = event.name || "";

  if (!words) {
    switch (event.action) {
      case "created":
        return targets.length
          ? [actor, ` created the group "${groupName}" and added `, ...targets]
          : [actor, ` created the group "${groupName}"`];
      case "added":
        return [actor, " added ", ...targets];
      case "removed":
        return [actor, " removed ", ...targets];
      case "left":
        return [actor, " left the group"];
      case "renamed":
        return [actor, ` renamed the group to "${groupName}"`];
      case "photoChanged":
        return [actor, " changed the group photo"];
      case "photoRemoved":
        return [actor, " removed the group photo"];
      default:
        return [message?.body || ""];
    }
  }

  const fr = locale === "fr";
  switch (event.action) {
    case "created":
      if (viewerActed) {
        return targets.length
          ? [fr ? `Vous avez créé le groupe "${groupName}" et ajouté ` : `Je hebt de groep "${groupName}" aangemaakt en `, ...targets, ...(fr ? [] : [" toegevoegd"])]
          : [fr ? `Vous avez créé le groupe "${groupName}"` : `Je hebt de groep "${groupName}" aangemaakt`];
      }
      return targets.length
        ? [actor, fr ? ` a créé le groupe "${groupName}" et a ajouté ` : ` heeft de groep "${groupName}" aangemaakt en `, ...targets, ...(fr ? [] : [" toegevoegd"])]
        : [actor, fr ? ` a créé le groupe "${groupName}"` : ` heeft de groep "${groupName}" aangemaakt`];
    case "added":
      if (viewerActed) return [fr ? "Vous avez ajouté " : "Je hebt ", ...targets, ...(fr ? [] : [" toegevoegd"])];
      if (onlyYou) return [actor, fr ? " vous a ajouté" : " heeft je toegevoegd"];
      return [actor, fr ? " a ajouté " : " heeft ", ...targets, ...(fr ? [] : [" toegevoegd"])];
    case "removed":
      if (viewerActed) return [fr ? "Vous avez retiré " : "Je hebt ", ...targets, ...(fr ? [] : [" verwijderd"])];
      if (onlyYou) return [actor, fr ? " vous a retiré" : " heeft je verwijderd"];
      return [actor, fr ? " a retiré " : " heeft ", ...targets, ...(fr ? [] : [" verwijderd"])];
    case "left":
      return viewerActed
        ? [fr ? "Vous avez quitté le groupe" : "Je hebt de groep verlaten"]
        : [actor, fr ? " a quitté le groupe" : " heeft de groep verlaten"];
    case "renamed":
      return viewerActed
        ? [fr ? `Vous avez renommé le groupe en "${groupName}"` : `Je hebt de groep hernoemd naar "${groupName}"`]
        : [actor, fr ? ` a renommé le groupe en "${groupName}"` : ` heeft de groep hernoemd naar "${groupName}"`];
    case "photoChanged":
      return viewerActed
        ? [fr ? "Vous avez modifié la photo du groupe" : "Je hebt de groepsfoto gewijzigd"]
        : [actor, fr ? " a modifié la photo du groupe" : " heeft de groepsfoto gewijzigd"];
    case "photoRemoved":
      return viewerActed
        ? [fr ? "Vous avez supprimé la photo du groupe" : "Je hebt de groepsfoto verwijderd"]
        : [actor, fr ? " a supprimé la photo du groupe" : " heeft de groepsfoto verwijderd"];
    default:
      return [message?.body || ""];
  }
}

/** Group activity notice from the viewer's point of view ("You added Anna", "Nayem removed you"). */
export function systemMessageText(message, currentUserId, locale = "en") {
  return systemMessageParts(message, currentUserId, locale)
    .map((part) => (typeof part === "string" ? part : part.text))
    .join("");
}

/**
 * @param {object} message API or realtime message
 * @param {string} [currentUserId]
 */
export function toMessageModel(message, currentUserId, options = {}) {
  if (!message?.id) return null;
  const isSystem = message.type === "SYSTEM";
  const isCall = message.type === "CALL";
  const isMine =
    currentUserId && message.senderId
      ? message.senderId === currentUserId
      : message.from === "me";
  const textParts = isSystem ? systemMessageParts(message, currentUserId, options.locale || "en") : null;
  const call = isCall ? callMessageSummary(message, currentUserId) : null;
  const body = isSystem
    ? textParts.map((part) => (typeof part === "string" ? part : part.text)).join("")
    : message.body || "";

  return {
    id: message.id,
    body,
    text: body,
    textParts,
    isSystem,
    isCall,
    call,
    eventTime: isSystem || isCall ? formatEventTime(message.time, options) : "",
    attachments: Array.isArray(message.attachments) ? message.attachments : [],
    listing: toChatListingModel(message.surplusListing || message.listing),
    from: isSystem || isCall ? "system" : isMine ? "me" : "them",
    senderId: message.senderId || null,
    sender: typeof message.sender === "string" ? message.sender : null,
    senderAvatar: message.senderAvatar || null,
    senderInitials: message.senderInitials || null,
    time: formatBubbleTime(message.time, new Date(), options),
    createdAt: message.time || null,
    edited: Boolean(message.editedAt),
  };
}

/**
 * For direct chats: true when the other participant has read up to the
 * caller's latest message.
 */
export function isSeenByOther(conversation, messages, currentUserId) {
  if (!conversation || conversation.isGroup || !currentUserId) return false;
  const lastMine = [...messages].reverse().find((m) => m.senderId === currentUserId);
  if (!lastMine?.createdAt) return false;
  const other = conversation.participants?.find((p) => p.id !== currentUserId);
  const readAt = toDate(other?.lastReadAt);
  const sentAt = toDate(lastMine.createdAt);
  return Boolean(readAt && sentAt && readAt >= sentAt);
}
