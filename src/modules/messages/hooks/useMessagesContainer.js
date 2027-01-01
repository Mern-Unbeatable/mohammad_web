import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/modules/auth';
import { useCall } from '@/features/calls';
import {
  addParticipants,
  clearMessagesError,
  createGroup,
  deleteMessage,
  editMessage,
  fetchConversations,
  fetchRecipients,
  fetchThread,
  leaveConversation,
  messagesApi,
  nextConversationsParams,
  olderMessagesParams,
  removeParticipant,
  resetMessages,
  sendMessage,
  setActiveConversation,
  startDirect,
  updateGroup,
} from '@/features/messages';
import { CHAT_SECTIONS, chatPath, chatTargetFor } from '@/features/messages/chatPaths';
import {
  marketplaceListingPath,
  surplusListingPath,
} from '@/modules/messages/constant/marketplacePaths';
import { memberProfilePath } from '@/modules/messages/constant/memberProfilePaths';
import { CHAT_TAB } from '../constant/constants';
import { sectionForTab, tabForSection, typeForTab } from '../utils/chatTabs';
import { findConversation, hasMorePages, memberNameFor } from '../utils/chatModels';
import { uiText } from '@/i18n';
import { messagesErrorText } from '../utils/messagesText';
import { useTypingIndicators } from './useTypingIndicators';
import { useConversationSearch } from './useConversationSearch';
import { useListingDraft } from './useListingDraft';
import { useOpenConversationFromUrl } from './useOpenConversationFromUrl';
import { useOpenNewestOnDesktop } from './useOpenNewestOnDesktop';
import { useChatRealtime } from './useChatRealtime';
import { useChatModels } from './useChatModels';

/**
 * Wires the messages slice, URL and realtime hooks into props for
 * `MessagesPageContent` and the inbox modals.
 */
export function useMessagesContainer({ variant, basePath, section, targetId }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const currentUserId = user?.id;
  const currentRole = user?.role;
  const { startCall } = useCall();
  const {
    conversations,
    conversationsMeta,
    conversationsLoading,
    conversationsLoadingMore,
    conversationsError,
    activeConversationId,
    activeDetail,
    messages,
    messagesHasMore,
    messagesLoading,
    olderLoading,
    recipients,
    recipientsLoading,
    onlineUserIds,
    sending,
    actionLoading,
    error,
  } = useSelector((state) => state.messages);

  const tab = tabForSection(section);
  const type = typeForTab(tab);
  const [newMessageOpen, setNewMessageOpen] = useState(false);
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [confirmLeave, setConfirmLeave] = useState(false);

  const { typingByConversation, setTyping } = useTypingIndicators();

  useEffect(() => () => dispatch(resetMessages()), [dispatch]);

  const { query, setQuery, search, clearSearch } = useConversationSearch(type);

  useEffect(() => {
    if (!error) return;
    toast.error(messagesErrorText(error));
    dispatch(clearMessagesError());
  }, [error, dispatch]);

  const goTo = useCallback(
    (target, options) => navigate(chatPath(basePath, target), options),
    [navigate, basePath],
  );

  const { pendingListing, dropListingParam } = useListingDraft({
    section,
    targetId,
    currentUserId,
  });

  const getListingHref = useCallback(
    (listingId, listing) =>
      listing?.source === 'surplus'
        ? surplusListingPath(currentRole, listingId)
        : marketplaceListingPath(currentRole, listingId),
    [currentRole],
  );

  const getProfileHref = useCallback(
    (userId) => memberProfilePath(currentRole, userId),
    [currentRole],
  );

  const { missingDirectId, clearMissingDirect } = useOpenConversationFromUrl({
    section,
    targetId,
    basePath,
    conversations,
    activeConversationId,
  });

  useOpenNewestOnDesktop({ targetId, conversationsLoading, conversations, type, goTo });

  const activeRaw = findConversation(conversations, activeDetail, activeConversationId);

  const typingEmitter = useChatRealtime({
    type,
    search,
    conversations,
    activeConversationId,
    activeRaw,
    currentUserId,
    typingByConversation,
    setTyping,
    onActiveRemoved: () => {
      setInfoOpen(false);
      goTo({ section }, { replace: true });
    },
  });

  const { onlineSet, chats, activeModel, activeChat, seen } = useChatModels({
    conversations,
    messages,
    onlineUserIds,
    typingByConversation,
    activeRaw,
    activeConversationId,
    currentUserId,
  });

  const composeUserId =
    section === CHAT_SECTIONS.DIRECT && targetId && missingDirectId === targetId
      ? targetId
      : null;
  const mobilePanel = targetId ? 'chat' : 'list';
  const startedDirectRef = useRef(false);

  const handleSearchRecipients = useCallback(
    (term) => dispatch(fetchRecipients({ search: term, include: composeUserId || undefined })),
    [dispatch, composeUserId],
  );

  const openChat = (id) => {
    const target = chatTargetFor(findConversation(conversations, activeDetail, id));
    if (target) {
      if (target.section !== section || target.id !== targetId) goTo(target);
      return;
    }
    // A direct chat whose other member is gone has no addressable URL.
    if (id !== activeConversationId) {
      dispatch(setActiveConversation(id));
      dispatch(fetchThread({ conversationId: id }));
    }
  };

  const handleTabChange = (nextTab) => {
    if (nextTab === tab) return;
    clearSearch();
    goTo({ section: sectionForTab(nextTab) });
  };

  const handleSend = async ({ body, attachments, listingId, surplusListingId }) => {
    if (!activeConversationId) return false;
    typingEmitter.stop();
    const result = await dispatch(
      sendMessage({
        conversationId: activeConversationId,
        body,
        attachments,
        listingId,
        surplusListingId,
      }),
    );
    const ok = sendMessage.fulfilled.match(result);
    if (ok && (listingId || surplusListingId)) dropListingParam();
    return ok;
  };

  const handleUploadFile = async (file) => {
    try {
      return await messagesApi.uploadAttachment(file);
    } catch (err) {
      toast.error(messagesApi.getApiErrorMessage(err, uiText('dash.messages.uploadFailed', { name: file.name })));
      return null;
    }
  };

  /** The created/reused conversation is already active; load it and point the URL at it. */
  const openFreshThread = (conversation, options) => {
    if (conversation?.id) dispatch(fetchThread({ conversationId: conversation.id }));
    const target = chatTargetFor(conversation);
    if (target) goTo(target, options);
  };

  const closeNewMessage = () => {
    setNewMessageOpen(false);
    const started = startedDirectRef.current;
    startedDirectRef.current = false;
    // Dismissing the composer opened by `messages/:userId` leaves that URL.
    if (composeUserId && !started) goTo({ section: CHAT_SECTIONS.DIRECT }, { replace: true });
    clearMissingDirect();
  };

  const handleStartDirect = async ({ recipientId, message, listingId, surplusListingId }) => {
    const result = await dispatch(
      startDirect({ participantId: recipientId, message, listingId, surplusListingId }),
    );
    if (!startDirect.fulfilled.match(result)) return false;
    startedDirectRef.current = true;
    openFreshThread(result.payload, { replace: Boolean(composeUserId) });
    return true;
  };

  const handleCreateGroup = async ({ name, members }) => {
    const result = await dispatch(createGroup({ name, participantIds: members }));
    if (!createGroup.fulfilled.match(result)) return false;
    toast.success(uiText('dash.messages.groupCreated', { name }));
    openFreshThread(result.payload);
    return true;
  };

  /** Resolves true when saved, so the bubble can leave edit mode. */
  const handleEditMessage = async (messageId, body) => {
    if (!activeConversationId) return false;
    const result = await dispatch(
      editMessage({ conversationId: activeConversationId, messageId, body }),
    );
    const ok = editMessage.fulfilled.match(result);
    if (ok) toast.success(uiText('dash.messages.messageUpdated'));
    return ok;
  };

  const handleConfirmDelete = async () => {
    const messageId = pendingDeleteId;
    setPendingDeleteId(null);
    if (!activeConversationId || !messageId) return;
    const result = await dispatch(deleteMessage({ conversationId: activeConversationId, messageId }));
    if (deleteMessage.fulfilled.match(result)) toast.success(uiText('dash.messages.messageDeleted'));
  };

  const handleConfirmLeave = async () => {
    if (!activeConversationId) return;
    const result = await dispatch(leaveConversation(activeConversationId));
    setConfirmLeave(false);
    if (leaveConversation.fulfilled.match(result)) {
      toast.success(uiText('dash.messages.leftGroup'));
      setInfoOpen(false);
      goTo({ section: CHAT_SECTIONS.GROUP }, { replace: true });
    }
  };

  /** Failures are toasted from the slice error; `successMessage` is toasted on success. */
  const runGroupAction = async (thunk, arg, successMessage) => {
    const result = await dispatch(thunk(arg));
    const ok = thunk.fulfilled.match(result);
    if (ok && successMessage) toast.success(successMessage);
    return ok;
  };

  /** `file: null` removes the photo. */
  const handleChangeGroupPhoto = async (file) => {
    const conversationId = activeConversationId;
    let avatar = null;
    if (file) {
      try {
        avatar = await messagesApi.uploadGroupPhoto(file);
      } catch (error) {
        toast.error(messagesApi.getApiErrorMessage(error, uiText('dash.messages.photoUploadFailed')));
        return false;
      }
    }
    return runGroupAction(
      updateGroup,
      { conversationId, changes: { avatar } },
      file ? uiText('dash.messages.photoUpdated') : uiText('dash.messages.photoRemoved'),
    );
  };

  const recipientProps = {
    recipients,
    recipientsLoading,
    onSearchRecipients: handleSearchRecipients,
  };

  return {
    pageProps: {
      variant,
      emptyTitle: currentRole === "ADMIN" ? "You're all caught up" : undefined,
      tab,
      onTabChange: handleTabChange,
      chats,
      activeChat,
      activeChatId: activeConversationId,
      onSelectChat: openChat,
      query,
      onSearchChange: setQuery,
      onSend: handleSend,
      onTyping: typingEmitter.notify,
      onTypingStop: typingEmitter.stop,
      sending,
      onUploadFile: handleUploadFile,
      showNewMessageButton: tab === CHAT_TAB.MESSAGES,
      onNewMessage: () => setNewMessageOpen(true),
      showCreateGroupButton: tab === CHAT_TAB.GROUPS,
      onCreateGroup: () => setGroupModalOpen(true),
      onLeave: () => setConfirmLeave(true),
      onDeleteMessage: setPendingDeleteId,
      onEditMessage: handleEditMessage,
      onOpenInfo: () => setInfoOpen(true),
      onStartCall: startCall,
      loading: conversationsLoading,
      listError: conversationsError ? messagesErrorText(conversationsError) : conversationsError,
      onRetryList: () => dispatch(fetchConversations({ type, search, page: 1 })),
      threadLoading: messagesLoading,
      hasMoreMessages: messagesHasMore,
      olderLoading,
      onLoadOlder: () =>
        dispatch(
          fetchThread({
            conversationId: activeConversationId,
            ...olderMessagesParams(messages),
          }),
        ),
      hasMoreChats: hasMorePages(conversationsMeta),
      loadingMoreChats: conversationsLoadingMore,
      onLoadMoreChats: () =>
        dispatch(
          fetchConversations({ type, search, ...nextConversationsParams(conversationsMeta) }),
        ),
      seen,
      pendingListing: composeUserId ? null : pendingListing,
      onRemovePendingListing: dropListingParam,
      getListingHref,
      getProfileHref,
      mobilePanel,
      onMobileBack: () => goTo({ section }, { replace: true }),
    },
    newMessageProps: {
      open: newMessageOpen || Boolean(composeUserId),
      onClose: closeNewMessage,
      onSend: handleStartDirect,
      ...recipientProps,
      initialRecipientId: composeUserId,
      listing: composeUserId ? pendingListing : null,
      onRemoveListing: dropListingParam,
      submitting: actionLoading,
    },
    createGroupProps: {
      open: groupModalOpen,
      onClose: () => setGroupModalOpen(false),
      onCreate: handleCreateGroup,
      ...recipientProps,
      submitting: actionLoading,
    },
    infoProps: {
      open: infoOpen,
      conversation: activeModel,
      currentUserId,
      onlineUserIds: onlineSet,
      onClose: () => setInfoOpen(false),
      onRename: (name) =>
        runGroupAction(
          updateGroup,
          { conversationId: activeConversationId, changes: { name } },
          uiText('dash.messages.groupRenamed'),
        ),
      onChangePhoto: handleChangeGroupPhoto,
      onAddMembers: (participantIds) =>
        runGroupAction(
          addParticipants,
          { conversationId: activeConversationId, participantIds },
          participantIds.length === 1
            ? uiText('dash.messages.memberAdded')
            : uiText('dash.messages.membersAdded', { count: participantIds.length }),
        ),
      onRemoveMember: (userId) =>
        runGroupAction(
          removeParticipant,
          { conversationId: activeConversationId, userId },
          uiText('dash.messages.memberRemoved', {
            name: memberNameFor(activeModel?.participants, userId, uiText('dash.messages.memberFallback')),
          }),
        ),
      onLeave: () => setConfirmLeave(true),
      ...recipientProps,
      getProfileHref,
      busy: actionLoading,
    },
    deleteProps: {
      open: Boolean(pendingDeleteId),
      onClose: () => setPendingDeleteId(null),
      onConfirm: handleConfirmDelete,
    },
    leaveProps: {
      open: confirmLeave,
      confirming: actionLoading,
      onClose: () => setConfirmLeave(false),
      onConfirm: handleConfirmLeave,
    },
  };
}
