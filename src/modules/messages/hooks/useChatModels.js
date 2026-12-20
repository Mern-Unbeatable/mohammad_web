import { useMemo } from 'react';
import { isSeenByOther, toConversationModel, toMessageModel } from '@/features/messages';
import { useLocale, useT } from '@/i18n';
import { typingNamesFor, withTypingNames } from '../utils/chatModels';
import { callLabelText } from '../utils/messagesText';

/** View models for the conversation list and the open thread. */
export function useChatModels({
  conversations,
  messages,
  onlineUserIds,
  typingByConversation,
  activeRaw,
  activeConversationId,
  currentUserId,
}) {
  const t = useT();
  const { locale, dateLocale } = useLocale();
  const onlineSet = useMemo(() => new Set(onlineUserIds), [onlineUserIds]);
  const format = { locale, dateLocale, t };

  const chats = useMemo(
    () =>
      conversations
        .map((c) => toConversationModel(c, { onlineUserIds: onlineSet, currentUserId, ...format }))
        .filter(Boolean)
        .map((chat) => withTypingNames(chat, typingByConversation[chat.id]))
        .map((chat) =>
          chat.typingNames
            ? { ...chat, typingNames: chat.typingNames.map((name) => (name === "Someone" ? t("dash.messages.someone") : name)) }
            : chat,
        ),
    [conversations, onlineSet, currentUserId, typingByConversation, locale, dateLocale, t],
  );

  const messageModels = useMemo(
    () =>
      messages
        .map((m) => toMessageModel(m, currentUserId, format))
        .filter(Boolean)
        .map((message) =>
          message.call
            ? { ...message, call: { ...message.call, label: callLabelText(message.call.label, t) } }
            : message,
        ),
    [messages, currentUserId, locale, dateLocale, t],
  );

  const activeModel = activeRaw
    ? toConversationModel(activeRaw, { onlineUserIds: onlineSet, currentUserId, ...format })
    : null;
  const typingNames = typingNamesFor(
    activeModel?.participants,
    typingByConversation[activeConversationId],
  ).map((name) => (name === "Someone" ? t("dash.messages.someone") : name));
  const activeChat = activeModel
    ? { ...activeModel, messages: messageModels, typingNames }
    : null;
  const seen = isSeenByOther(activeRaw, messageModels, currentUserId);

  return { onlineSet, chats, activeModel, activeChat, seen };
}
