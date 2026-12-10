import Card from "@/components/ui/Card";
import ActivityTabBar from "../activity/ActivityTabBar";
import ActivityItems from "../activity/ActivityItems";
import { useActivityTab } from "../../hooks/useActivityTab";
import { buildActivityTabs } from "../../utils/activity";
import { POSTS_TAB, USER_CONTENT_KINDS } from "../../constant/constants";

/** "Latest 6 of 14" under the panel title (just the total when everything is shown). */
const panelSubtitle = (section) => {
  const shown = section?.items?.length ?? 0;
  const total = section?.total ?? shown;
  if (!total) return null;
  return total > shown ? `Latest ${shown} of ${total}` : `${total} in total`;
};

/**
 * Posts tab plus one tab per content kind (`advertisements` | `listings` | `jobs`)
 * for a user's admin profile. `posts` is the feed node; the tab lives in `?tab=`.
 */
const ProfileActivityTabs = ({
  posts,
  postsTotal,
  content,
  contentLoading = false,
  kinds = USER_CONTENT_KINDS,
}) => {
  const tabs = buildActivityTabs({ postsTotal, kinds, content, contentLoading });
  const { active, setActive } = useActivityTab(tabs);
  const subtitle = contentLoading ? null : panelSubtitle(content?.[active.id]);

  return (
    <div className="space-y-4">
      <Card>
        <ActivityTabBar
          tabs={tabs}
          activeId={active.id}
          onChange={setActive}
          className="overflow-x-auto border-b-0 [scrollbar-width:none]"
        />
      </Card>

      {active.id === POSTS_TAB.id ? (
        posts
      ) : (
        <Card role="tabpanel" aria-label={active.title}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[#E4E7EC] px-4 py-3.5 sm:px-5">
            <h2 className="text-[15px] font-bold text-deep-blue">{active.title}</h2>
            {subtitle ? <p className="text-[12px] text-[#64748B]">{subtitle}</p> : null}
          </div>
          <ActivityItems
            kind={active.id}
            section={content?.[active.id]}
            loading={contentLoading}
            empty={active.empty}
            emptyIcon={active.icon}
          />
        </Card>
      )}
    </div>
  );
};

export default ProfileActivityTabs;
