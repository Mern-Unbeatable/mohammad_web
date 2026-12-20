import { useT } from "@/i18n";

const PostsEmptyState = () => {
  const t = useT();
  return (
    <div className="rounded-xl border border-[#E4E7EC] bg-white px-6 py-14 text-center">
      <p className="text-[15px] font-semibold text-deep-blue sm:text-[16px]">{t("supplier.general.emptyTitle")}</p>
      <p className="mt-2 text-[14px] text-[#64748B] sm:text-[15px]">
        {t("supplier.general.emptyBody")}
      </p>
    </div>
  );
};

export default PostsEmptyState;
