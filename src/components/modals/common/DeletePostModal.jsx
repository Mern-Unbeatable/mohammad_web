import ConfirmModal from '@/components/modals/common/ConfirmModal';
import { useT } from '@/i18n';

const PostTitleDescription = ({ post }) => {
  const t = useT();
  return (
  <p className="text-[14px] leading-relaxed text-[#64748B]">
    {t('dash.profile.deleteNamed', { title: post.title || t('dash.profile.thisPost') })}
  </p>
  );
};

/**
 * Confirms permanently deleting a post. Opens while `post` is set unless
 * `open` is given; without `description` it names the post's title.
 */
const DeletePostModal = ({
  post,
  open = Boolean(post),
  description,
  deleting,
  onClose,
  onConfirm,
}) => {
  const t = useT();
  return (
  <ConfirmModal
    open={open}
    title={t('dash.feed.deleteTitle')}
    description={description ?? (post ? <PostTitleDescription post={post} /> : null)}
    confirmLabel={t('dash.common.delete')}
    cancelLabel={t('dash.common.cancel')}
    confirmingLabel={t('dash.profile.deleting')}
    confirming={deleting}
    onClose={onClose}
    onConfirm={onConfirm}
  />
  );
};

export default DeletePostModal;
