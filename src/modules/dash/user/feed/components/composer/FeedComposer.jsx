import Avatar from '@/components/ui/Avatar';
import { useT } from '@/i18n';
import { POST_TYPE_OPTIONS } from '../../utils/postTypeOptions';

const POST_TYPE_KEYS = {
  post: 'dash.feed.createPost',
  question: 'dash.feed.askQuestion',
  share: 'dash.feed.shareInfo',
};

/** "Share an update" box at the top of the feed; each chip opens the modal on that post type. */
const FeedComposer = ({ onCreatePost, user }) => {
  const t = useT();
  return (
  <div className="rounded-xl border border-[#E4E7EC] bg-white p-4">
    <div className="flex gap-3">
      <Avatar
        src={user?.avatar}
        alt={user?.name || t('dash.common.member')}
        initials={user?.initials || 'MB'}
        size="md"
      />
      <button
        type="button"
        onClick={() => onCreatePost()}
        className="flex-1 rounded-full border border-[#E4E7EC] bg-[#F9FAFB] px-4 py-2.5 text-left text-[14px] text-[#98A2B3] transition-colors hover:border-[#D0D5DD] hover:bg-white"
      >
        {t('dash.feed.composer')}
      </button>
    </div>
    <div className="mt-3 flex flex-wrap gap-2 border-t border-[#E4E7EC] pt-3">
      {POST_TYPE_OPTIONS.map(({ id }) => (
        <button
          key={id}
          type="button"
          onClick={() => onCreatePost(id)}
          className="rounded-full border border-[#E4E7EC] px-3.5 py-1.5 text-[12px] font-semibold text-[#475467] transition-colors hover:border-primary hover:text-primary"
        >
          {t(POST_TYPE_KEYS[id] || 'dash.feed.createPost')}
        </button>
      ))}
    </div>
  </div>
  );
};

export default FeedComposer;
