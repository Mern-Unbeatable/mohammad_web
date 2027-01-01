import { createPortal } from "react-dom";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { Input } from "@/components/form-controls";
import { panelPrimaryBtn } from "@/components/layout/panelPageTheme";
import ConfirmModal from "@/components/modals/common/ConfirmModal";
import { useBodyScrollLock } from "@/shared/hooks/useBodyScrollLock";

/** Add, rename, and delete the categories used by an admin filter row. */
const CategoryManageModal = ({
  open,
  list,
  onClose,
  onRenamed,
  onDeleted,
  title = "General categories",
  placeholder = "e.g. Events",
  deleteDescription = (name) =>
    `Remove ${name} from the general filters. Existing posts keep their current category.`,
}) => {
  useBodyScrollLock(open);
  if (!open) return null;

  const addDisabled = !list.draft.trim() || list.duplicate || list.saving;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[210] flex items-center justify-center bg-black/80 p-4"
        onClick={list.saving ? undefined : onClose}
        role="presentation"
      >
        <div
          className="flex max-h-[90vh] w-full max-w-[480px] flex-col overflow-hidden rounded-xl bg-white shadow-xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="manage-categories-title"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-[#E4E7EC] px-4 py-3.5 sm:px-5">
            <h2 id="manage-categories-title" className="text-[17px] font-bold text-deep-blue">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              disabled={list.saving}
              className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F9FAFB] disabled:opacity-50"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                list.add();
              }}
            >
              <label htmlFor="general-category-new" className="mb-1.5 block text-[13px] font-medium text-deep-blue">
                Add a category
              </label>
              <div className="flex gap-2">
                <Input
                  variant="settings"
                  id="general-category-new"
                  type="text"
                  value={list.draft}
                  invalid={list.duplicate}
                  onChange={(event) => list.setDraft(event.target.value)}
                  placeholder={placeholder}
                  autoComplete="off"
                  maxLength={120}
                />
                <button
                  type="submit"
                  disabled={addDisabled}
                  className={`${panelPrimaryBtn} shrink-0 gap-1.5 disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  {list.saving ? "Saving…" : "Add"}
                </button>
              </div>
              {list.duplicate ? (
                <p role="alert" className="mt-1 text-[12px] text-[#D92D20]">
                  {list.draft.trim() === "All" ? "All is reserved for the full list." : "That category is already in the list."}
                </p>
              ) : null}
            </form>

            {list.items.length === 0 ? (
              <p className="rounded-lg border border-dashed border-[#D0D5DD] px-4 py-6 text-center text-[13px] text-[#64748B]">
                No categories yet. Add the first one above.
              </p>
            ) : (
              <ul className="space-y-2">
                {list.items.map((category) => (
                  <li
                    key={category}
                    className="flex items-center gap-2 rounded-lg border border-[#E4E7EC] px-3 py-2"
                  >
                    {list.editing === category ? (
                      <form
                        className="flex min-w-0 flex-1 gap-2"
                        onSubmit={async (event) => {
                          event.preventDefault();
                          const renamed = await list.saveEdit();
                          if (renamed) onRenamed?.(category, renamed === true ? category : renamed);
                        }}
                      >
                        <Input
                          variant="settings"
                          value={list.editDraft}
                          invalid={list.editDuplicate}
                          onChange={(event) => list.setEditDraft(event.target.value)}
                          aria-label={`Rename ${category}`}
                          maxLength={120}
                        />
                        <button
                          type="submit"
                          disabled={!list.editDraft.trim() || list.editDuplicate || list.saving}
                          className={`${panelPrimaryBtn} shrink-0 disabled:cursor-not-allowed disabled:opacity-50`}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={list.cancelEdit}
                          className="shrink-0 text-[12px] font-semibold text-[#475467]"
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <>
                        <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-deep-blue">
                          {category}
                        </span>
                        <button
                          type="button"
                          onClick={() => list.startEdit(category)}
                          className="rounded-md p-1.5 text-[#64748B] hover:bg-[#F9FAFB]"
                          aria-label={`Edit ${category}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => list.requestDelete(category)}
                          className="rounded-md p-1.5 text-[#64748B] hover:bg-[#FEF3F2] hover:text-[#D92D20]"
                          aria-label={`Remove ${category}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {list.editDuplicate ? (
              <p role="alert" className="text-[12px] text-[#D92D20]">
                {list.editDraft.trim() === "All" ? "All is reserved for the full list." : "That category is already in the list."}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(list.pendingDelete)}
        title="Delete category?"
        description={list.pendingDelete ? deleteDescription(list.pendingDelete) : ""}
        confirming={list.saving}
        onClose={list.cancelDelete}
        onConfirm={async () => {
          const removed = list.pendingDelete;
          const ok = await list.confirmDelete();
          if (ok) onDeleted?.(removed);
        }}
      />
    </>,
    document.body,
  );
};

export default CategoryManageModal;
