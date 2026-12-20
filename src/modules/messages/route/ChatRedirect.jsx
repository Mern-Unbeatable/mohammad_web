import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router';
import { toast } from 'react-hot-toast';
import { parseLegacyChatLink, resolveLegacyChatLink } from '@/features/messages';
import { chatPath } from '@/features/messages/chatPaths';
import PageLoadingFallback from '@/components/loader/fallbacks/PageLoadingFallback';
import { useChatRoute } from './useChatRoute';
import { messagesErrorText } from '../utils/messagesText';
import { useT } from '@/i18n';

/**
 * Chat index / unknown-path fallback. Also upgrades legacy query links
 * (`?user=<id>`, `?conversation=<id>`) still stored in older notifications.
 */
const ChatRedirect = () => {
  const t = useT();
  const { basePath } = useChatRoute();
  const { search } = useLocation();
  const link = search ? `${basePath}${search}` : null;
  const isLegacy = Boolean(parseLegacyChatLink(link));
  const [resolved, setResolved] = useState(null);

  useEffect(() => {
    if (!isLegacy) return undefined;
    let cancelled = false;
    resolveLegacyChatLink(link, basePath)
      .catch(() => {
        toast.error(messagesErrorText('That conversation is no longer available'));
        return chatPath(basePath);
      })
      .then((to) => {
        if (!cancelled) setResolved({ link, to });
      });
    return () => {
      cancelled = true;
    };
  }, [isLegacy, link, basePath]);

  if (isLegacy) {
    if (resolved?.link !== link) return <PageLoadingFallback label={t('dash.messages.opening')} />;
    return <Navigate to={resolved.to} replace />;
  }
  return <Navigate to={chatPath(basePath)} replace />;
};

export default ChatRedirect;
