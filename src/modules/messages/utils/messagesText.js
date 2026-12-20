import { uiText } from "@/i18n";

const ERROR_KEYS = {
  "Failed to load conversations": "dash.messages.loadConversationsFailed",
  "Failed to load conversation": "dash.messages.loadConversationFailed",
  "Failed to open conversation": "dash.messages.openConversationFailed",
  "Failed to load messages": "dash.messages.loadMessagesFailed",
  "Failed to mark conversation as read": "dash.messages.markReadFailed",
  "Failed to load unread messages": "dash.messages.loadUnreadFailed",
  "Failed to load contacts": "dash.messages.loadContactsFailed",
  "Failed to start conversation": "dash.messages.startFailed",
  "Failed to create group": "dash.messages.createGroupFailed",
  "Failed to send message": "dash.messages.sendFailed",
  "Failed to edit message": "dash.messages.editFailed",
  "Failed to delete message": "dash.messages.deleteFailed",
  "Failed to leave conversation": "dash.messages.leaveFailed",
  "Failed to update group": "dash.messages.updateGroupFailed",
  "Failed to add members": "dash.messages.addMembersFailed",
  "Failed to remove member": "dash.messages.removeMemberFailed",
  "That listing is no longer available": "dash.messages.listingGone",
  "That conversation is no longer available": "dash.notifications.chatGone",
  "This conversation is no longer available": "dash.messages.conversationGone",
};

/** Translate a known client fallback. API messages stay as returned. */
export const messagesErrorText = (message) => {
  const key = ERROR_KEYS[message];
  return key ? uiText(key) : message;
};

const CALL_KEYS = {
  "Outgoing voice call": "dash.messages.outgoingCall",
  "Incoming voice call": "dash.messages.incomingCall",
  "No answer": "dash.messages.noAnswer",
  "Missed voice call": "dash.messages.missedCall",
  "Call declined": "dash.messages.callDeclined",
  "Declined voice call": "dash.messages.declinedCall",
  "Cancelled call": "dash.messages.cancelledCall",
  "Call failed": "dash.messages.callFailed",
  "Voice call": "dash.messages.voiceCall",
};

export const callLabelText = (label, t) => {
  const key = CALL_KEYS[label];
  return key ? t(key) : label;
};

export const previewText = (preview, t) => {
  if (preview === "Sent an attachment") return t("dash.messages.sentAttachment");
  const many = /^Sent (\d+) attachments$/.exec(preview || "");
  if (many) return t("dash.messages.sentAttachments", { count: many[1] });
  if (preview === "Voice call") return t("dash.messages.voiceCall");
  if (preview === "Shared a listing") return t("dash.messages.sharedListing");
  return preview;
};
