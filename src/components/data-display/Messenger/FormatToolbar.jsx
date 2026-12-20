import { Bold, Code, Italic, List, ListOrdered, Strikethrough } from "lucide-react";
import { useT } from "@/i18n";

const FORMAT_TOOLS = [
  { kind: "bold", labelKey: "dash.messages.bold", shortcut: "Ctrl+B", icon: <Bold className="h-4 w-4" /> },
  { kind: "italic", labelKey: "dash.messages.italic", shortcut: "Ctrl+I", icon: <Italic className="h-4 w-4" /> },
  { kind: "strike", labelKey: "dash.messages.strike", icon: <Strikethrough className="h-4 w-4" /> },
  { kind: "code", labelKey: "dash.messages.code", shortcut: "Ctrl+E", icon: <Code className="h-4 w-4" /> },
  { kind: "bullet", labelKey: "dash.messages.bullet", icon: <List className="h-4 w-4" /> },
  { kind: "numbered", labelKey: "dash.messages.numbered", icon: <ListOrdered className="h-4 w-4" /> },
];

/** Toolbar button that keeps the textarea's focus and selection while clicked. */
export const ComposerToolButton = ({ label, onClick, disabled = false, className = "", children }) => (
  <button
    type="button"
    onMouseDown={(e) => e.preventDefault()}
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    title={label}
    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F2F4F7] hover:text-deep-blue disabled:opacity-50 ${className}`}
  >
    {children}
  </button>
);

/** Bold / italic / strike / code / list buttons; `onFormat(kind)` applies the edit. */
const FormatToolbar = ({ onFormat, disabled = false, className = "" }) => {
  const t = useT();
  return (
    <div className={`flex min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none] ${className}`}>
      {FORMAT_TOOLS.map(({ kind, labelKey, shortcut, icon }) => {
        const label = t(labelKey);
        return (
          <ComposerToolButton
            key={kind}
            label={shortcut ? `${label} (${shortcut})` : label}
            onClick={() => onFormat?.(kind)}
            disabled={disabled}
          >
            {icon}
          </ComposerToolButton>
        );
      })}
    </div>
  );
};

export default FormatToolbar;
