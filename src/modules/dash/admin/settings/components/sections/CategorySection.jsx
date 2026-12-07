import { Plus, X } from "lucide-react";
import Card from "@/components/ui/Card";
import { panelPrimaryBtn } from "@/components/layout/panelPageTheme";
import { Input } from "@/components/form-controls";
import SectionHeader from "../common/SectionHeader";
import SaveBar from "../common/SaveBar";

const CategoryTag = ({ label, onRemove }) => (
  <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-green-secondary bg-green-secondary/40 py-1 pl-3 pr-1.5 text-[13px] font-semibold text-green-primary">
    <span className="truncate">{label}</span>
    <button
      type="button"
      onClick={onRemove}
      className="shrink-0 rounded-full p-0.5 text-green-primary/70 transition-colors hover:bg-white hover:text-[#D92D20]"
      aria-label={`Remove ${label}`}
    >
      <X className="h-3.5 w-3.5" aria-hidden />
    </button>
  </span>
);

/**
 * Editable category list: type a name and press Enter (or Add), remove tags with their X, then
 * save. Used for the marketplace and the general categories.
 */
const CategorySection = ({ id, title, subtitle, icon, iconClass, list }) => {
  const addDisabled = !list.draft.trim() || list.duplicate;

  return (
    <Card className="flex flex-col overflow-hidden">
      <SectionHeader
        icon={icon}
        iconClass={iconClass}
        title={title}
        subtitle={subtitle}
        aside={
          <span className="rounded-full bg-[#F2F4F7] px-2.5 py-1 text-[12px] font-semibold text-[#475467]">
            {list.items.length}
          </span>
        }
      />

      <div className="flex-1 space-y-4 px-4 py-4 sm:px-5">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            list.add();
          }}
        >
          <label htmlFor={`${id}-new`} className="mb-1.5 block text-[13px] font-medium text-deep-blue">
            Add a category
          </label>
          <div className="flex gap-2">
            <Input
              variant="settings"
              id={`${id}-new`}
              type="text"
              value={list.draft}
              invalid={list.duplicate}
              onChange={(event) => list.setDraft(event.target.value)}
              placeholder="e.g. Microscopy"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={addDisabled}
              className={`${panelPrimaryBtn} shrink-0 gap-1.5 disabled:cursor-not-allowed disabled:opacity-50`}
            >
              <Plus className="h-4 w-4" aria-hidden />
              Add
            </button>
          </div>
          {list.duplicate ? (
            <p role="alert" className="mt-1 text-[12px] text-[#D92D20]">
              That category is already in the list.
            </p>
          ) : null}
        </form>

        {list.items.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[#D0D5DD] px-4 py-6 text-center text-[13px] text-[#64748B]">
            No categories yet. Add the first one above.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {list.items.map((category) => (
              <CategoryTag key={category} label={category} onRemove={() => list.remove(category)} />
            ))}
          </div>
        )}
      </div>

      <SaveBar
        dirty={list.dirty}
        saving={list.saving}
        onSave={list.save}
        onReset={list.reset}
        saveText="Save categories"
      />
    </Card>
  );
};

export default CategorySection;
