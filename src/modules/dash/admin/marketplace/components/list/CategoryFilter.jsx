import { Plus } from "lucide-react";
import { MARKETPLACE_CATEGORY_OPTIONS } from "@/features/dash/admin/marketplace";
import { useAuth } from "@/modules/auth";

const DEFAULT_CATEGORIES = MARKETPLACE_CATEGORY_OPTIONS;

/** Category pills; the active one is filled. Admins can open category management. */
const CategoryFilter = ({
  value,
  onChange,
  categories = DEFAULT_CATEGORIES,
  onManageCategories,
}) => {
  const { isAdmin } = useAuth();
  const canManageCategories = Boolean(isAdmin && onManageCategories);

  return (
    <div
      className={
        canManageCategories
          ? "flex flex-nowrap items-center gap-2 overflow-x-auto pb-1"
          : "flex flex-wrap gap-2"
      }
    >
      {categories.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
            value === item
              ? "bg-[#E67E22] text-white"
              : "border border-[#E4E7EC] bg-white text-[#475467] hover:border-[#D0D5DD] hover:text-deep-blue"
          }`}
        >
          {item}
        </button>
      ))}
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
  );
};

export default CategoryFilter;
