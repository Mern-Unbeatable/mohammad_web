import { MessageCircleQuestionMark, PenLine, Share2 } from "lucide-react";
import { useT } from "@/i18n";
import { POST_TYPE_OPTIONS } from "../../utils/postTypeOptions";

const POST_TYPE_KEYS = {
  post: "dash.feed.createPost",
  question: "dash.feed.askQuestion",
  share: "dash.feed.shareInfo",
};

const POST_TYPE_ICONS = {
  post: PenLine,
  question: MessageCircleQuestionMark,
  share: Share2,
};

const PostTypeChips = ({ value, onChange, disabled }) => {
  const t = useT();
  return (
  <div className="mb-4 flex flex-wrap gap-2">
    {POST_TYPE_OPTIONS.map(({ id }) => {
      const Icon = POST_TYPE_ICONS[id];
      return (
      <button
        key={id}
        type="button"
        onClick={() => onChange(id)}
        disabled={disabled}
        aria-pressed={value === id}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors sm:px-3.5 sm:text-[12px] ${
          value === id
            ? "border-primary bg-secondary text-primary"
            : "border-[#E4E7EC] text-[#475467] hover:border-primary/40"
        }`}
      >
        <Icon className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
        {t(POST_TYPE_KEYS[id] || "dash.feed.createPost")}
      </button>
      );
    })}
  </div>
  );
};

export default PostTypeChips;
