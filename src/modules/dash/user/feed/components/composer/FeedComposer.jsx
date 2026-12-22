import { MessageCircleQuestionMark, PenLine, Share2 } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import { useT } from '@/i18n';
import { POST_TYPE_OPTIONS } from '../../utils/postTypeOptions';

const POST_TYPE_KEYS = {
  post: 'dash.feed.createPost',
  question: 'dash.feed.askQuestion',
  share: 'dash.feed.shareInfo',
};

const POST_TYPE_ICONS = {
  post: PenLine,
  question: MessageCircleQuestionMark,
  share: Share2,
};

/** "Share an update" box at the top of the feed; each chip opens the modal on that post type. */
const FEED_CHIP_THEMES = [
  'border-[#C7D7FE] bg-[#EEF4FF] text-[#3538CD] hover:border-[#A4BCFD] hover:bg-[#E0EAFF]',
  'border-[#FCCEEE] bg-[#FDF2FA] text-[#C11574] hover:border-[#FAA7E0] hover:bg-[#FCE7F6]',
  'border-[#ABEFC6] bg-[#ECFDF3] text-[#027A48] hover:border-[#75E0A7] hover:bg-[#D1FADF]',
  'border-[#FEDF89] bg-[#FFFAEB] text-[#B54708] hover:border-[#FEC84B] hover:bg-[#FEF0C7]',
  'border-[#D9D6FE] bg-[#F4F3FF] text-[#5925DC] hover:border-[#BDB4FE] hover:bg-[#EBE9FE]',
  'border-[#B9E6FE] bg-[#F0F9FF] text-[#026AA2] hover:border-[#7CD4FD] hover:bg-[#E0F2FE]',
];

const FeedComposer = ({ onCreatePost, user }) => {
  const t = useT();

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#E4E7EC] bg-gradient-to-br from-white via-white to-[#F4F7FF] p-4 ">
      {/* Decorative gradient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-gradient-to-br from-[#C7D7FE] via-[#D9D6FE] to-transparent opacity-60 blur-2xl"
      />

      <div className="relative flex gap-3">
        {/* Avatar with soft gradient halo */}
        <div className="relative shrink-0">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-gradient-to-br from-[#7C5CFF] to-[#38BDF8] opacity-70 blur-[6px]"
          />
          <div className="relative rounded-full ring-2 ring-white">
            <Avatar
              src={user?.avatar}
              alt={user?.name || t('dash.common.member')}
              initials={user?.initials || 'MB'}
              size="md"
            />
          </div>
        </div>

        {/* Composer trigger */}
        <button
          type="button"
          onClick={() => onCreatePost()}
          className="group flex flex-1 items-center gap-2 rounded-full border border-[#E4E7EC] bg-[#F9FAFB] px-4 py-2.5 text-left text-[14px] text-[#98A2B3] transition-all duration-200 hover:border-[#A4BCFD] hover:bg-white hover:shadow-[0_6px_18px_-10px_rgba(53,56,205,0.45)]"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#98A2B3] shadow-sm transition-colors group-hover:bg-primary group-hover:text-white">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              aria-hidden="true"
              className="h-3 w-3"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
          <span className="flex-1 truncate">{t('dash.feed.composer')}</span>
        </button>
      </div>

      {/* Quick post-type chips */}
      <div className="relative mt-3 flex flex-wrap gap-2 border-t border-[#E4E7EC]/80 pt-3">
        {POST_TYPE_OPTIONS.map(({ id }, index) => {
          const Icon = POST_TYPE_ICONS[id];
          const theme = FEED_CHIP_THEMES[index % FEED_CHIP_THEMES.length];

          return (
            <button
              key={id}
              type="button"
              onClick={() => onCreatePost(id)}
              className={`group inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_6px_14px_-8px_rgba(16,24,40,0.45)] active:translate-y-0 ${theme}`}
            >
              <span className="flex h-4 w-4 items-center justify-center transition-transform duration-200 group-hover:scale-110">
                <Icon className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
              </span>
              {t(POST_TYPE_KEYS[id] || 'dash.feed.createPost')}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default FeedComposer;
