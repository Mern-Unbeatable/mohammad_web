import { Check, Loader2 } from "lucide-react";
import {
  panelPrimaryBtn,
  panelSecondaryBtn,
} from "@/components/layout/panelPageTheme";
import { saveLabel } from "../../utils/settingsForm";

/**
 * Card footer for an editable section: says whether anything is unsaved, and only enables
 * Save (and offers Discard) once something changed.
 */
const SaveBar = ({ dirty, saving, onSave, onReset, saveText = "Save changes" }) => (
  <div className="flex flex-col gap-3 border-t border-[#E4E7EC] bg-[#F9FAFB] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
    <p
      role="status"
      className={`inline-flex items-center gap-2 text-[13px] font-medium ${
        dirty ? "text-[#B54708]" : "text-[#64748B]"
      }`}
    >
      {dirty ? (
        <>
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#F79009]" aria-hidden />
          You have unsaved changes
        </>
      ) : (
        <>
          <Check className="h-4 w-4 shrink-0 text-[#12B76A]" aria-hidden />
          All changes saved
        </>
      )}
    </p>
    <div className="flex gap-2">
      {dirty && !saving ? (
        <button type="button" onClick={onReset} className={panelSecondaryBtn}>
          Discard
        </button>
      ) : null}
      <button
        type="button"
        disabled={!dirty || saving}
        onClick={onSave}
        className={`${panelPrimaryBtn} gap-2 disabled:cursor-not-allowed disabled:opacity-50`}
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
        {saveLabel(saving, saveText)}
      </button>
    </div>
  </div>
);

export default SaveBar;
