import { Link } from "react-router";
import { LayoutGrid, List, Newspaper, Plus } from "lucide-react";
import PanelPageHeader from "@/components/layout/PanelPageHeader";
import { panelPrimaryBtn } from "@/components/layout/panelPageTheme";
import { knownLabel, useT } from "@/i18n";
import { useAuth } from "@/modules/auth";
import { generalCategories } from "@/modules/dash/user/data/general";
import { GENERAL_PATH, GENERAL_VIEW, MY_GENERAL_POSTS_PATH } from "../../constant/constants";

const actionBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-[12px] font-semibold transition-colors";

const GeneralToolbar = ({
  category,
  onCategoryChange,
  activeView = GENERAL_VIEW.BROWSE,
  onCreatePost,
  showBrowse = true,
  showMyPost = true,
  showCreatePost = true,
  browseHref = GENERAL_PATH,
  myPostHref = MY_GENERAL_POSTS_PATH,
  categories = generalCategories,
  onManageCategories,
}) => {
  const t = useT();
  const { isAdmin } = useAuth();
  const canManageCategories = Boolean(isAdmin && onManageCategories);
  const hasActions = showBrowse || showMyPost || showCreatePost;

  return (
  <div className="mb-4 space-y-3 md:mb-6 lg:mb-8">
    <PanelPageHeader
      icon={LayoutGrid}
      title={t("dash.general.title")}
      subtitle={t("dash.general.subtitle")}
      action={
        hasActions ? (
        <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap">
          {showBrowse ? (
            <Link
              to={browseHref}
              className={`${actionBtn} ${
                activeView === GENERAL_VIEW.BROWSE
                  ? "bg-[#E8F3FB] text-primary"
                  : "border border-primary/30 text-primary hover:bg-[#E8F3FB]"
              }`}
            >
              <Newspaper className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{t("dash.general.allPosts")}</span>
            </Link>
          ) : null}
          {showMyPost ? (
            <Link
              to={myPostHref}
              className={`${actionBtn} ${
                activeView === GENERAL_VIEW.MINE
                  ? "bg-green-secondary text-green-primary"
                  : "border border-green-primary/30 text-green-primary hover:bg-green-secondary"
              }`}
            >
              <List className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{t("dash.general.myPost")}</span>
            </Link>
          ) : null}
          {showCreatePost ? (
            <button
              type="button"
              onClick={onCreatePost}
              className={`${panelPrimaryBtn} gap-1.5`}
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{t("dash.general.create")}</span>
            </button>
          ) : null}
        </div>
        ) : null
      }
    />

    <div
      className={
        canManageCategories
          ? "flex flex-nowrap items-center gap-2 overflow-x-auto pb-1"
          : "flex flex-wrap gap-2"
      }
    >
      {categories.map((item) => {
        const isActive = category === item;
        return (
          <button
            key={item}
            type="button"
            onClick={() => onCategoryChange(item)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
              isActive
                ? "bg-[#E67E22] text-white"
                : "border border-[#E4E7EC] bg-white text-[#475467] hover:border-[#D0D5DD] hover:text-deep-blue"
            }`}
          >
            {knownLabel(t, "dash.general.categories", item)}
          </button>
        );
      })}
      {canManageCategories ? (
        <button
          type="button"
          onClick={onManageCategories}
          aria-label="Manage categories"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-primary text-white transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" aria-hidden />
        </button>
      ) : null}
    </div>
  </div>
  );
};

export default GeneralToolbar;
