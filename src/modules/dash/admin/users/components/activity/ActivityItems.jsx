import ContentCard from "./ContentCard";
import { ROW_DETAILS } from "../../utils/activity";

/** Fills the width: as many cards per row as fit at 240px or more. */
const GRID_CLASS = "grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4 p-4 sm:p-5";

const CardSkeleton = () => (
  <li className="overflow-hidden rounded-xl border border-[#E4E7EC]">
    <span className="block aspect-[16/9] animate-pulse bg-[#E4E7EC]" />
    <span className="block space-y-2 p-3.5">
      <span className="block h-3.5 w-3/4 animate-pulse rounded bg-[#E4E7EC]" />
      <span className="block h-3 w-1/2 animate-pulse rounded bg-[#E4E7EC]" />
    </span>
  </li>
);

/** Cards for one content kind (`advertisements` | `listings` | `jobs`), or a skeleton / empty state. */
const ActivityItems = ({ kind, section, loading, empty, emptyIcon, gridClassName = GRID_CLASS }) => {
  const EmptyIcon = emptyIcon;

  if (loading) {
    return (
      <ul className={gridClassName} aria-busy="true">
        {[0, 1, 2].map((key) => (
          <CardSkeleton key={key} />
        ))}
      </ul>
    );
  }

  if (!section?.items?.length) {
    return (
      <div className="flex flex-col items-center px-6 py-14 text-center">
        {EmptyIcon ? (
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
            <EmptyIcon className="h-5 w-5" aria-hidden />
          </span>
        ) : null}
        <p className="text-[14px] font-semibold text-deep-blue">{empty}</p>
      </div>
    );
  }

  return (
    <ul className={gridClassName}>
      {section.items.map((item) => (
        <ContentCard key={item.id} item={item} details={ROW_DETAILS[kind](item)} />
      ))}
    </ul>
  );
};

export default ActivityItems;
