import { useT } from "@/i18n";
import { POST_TYPE_OPTIONS } from "../../utils/postTypeOptions";

const POST_TYPE_KEYS = {
  post: "dash.feed.createPost",
  question: "dash.feed.askQuestion",
  share: "dash.feed.shareInfo",
};

const PostTypeChips = ({ value, onChange, disabled }) => {
  const t = useT();
  return (
  <div className="mb-4 flex flex-wrap gap-2">
    {POST_TYPE_OPTIONS.map(({ id }) => (
      <button
        key={id}
        type="button"
        onClick={() => onChange(id)}
        disabled={disabled}
        aria-pressed={value === id}
        className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors sm:px-3.5 sm:text-[12px] ${
          value === id
            ? "border-primary bg-secondary text-primary"
            : "border-[#E4E7EC] text-[#475467] hover:border-primary/40"
        }`}
      >
        {t(POST_TYPE_KEYS[id] || "dash.feed.createPost")}
      </button>
    ))}
  </div>
  );
};

export default PostTypeChips;
