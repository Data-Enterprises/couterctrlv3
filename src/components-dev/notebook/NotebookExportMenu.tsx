// Hooks
import { useEffect, useRef, useState } from "react";

// Interfaces
import type { NotebookExport } from "./interfaces";

// Components
import { ArrowDownTrayIcon } from "@heroicons/react/24/outline";

interface NotebookExportMenuProps {
  choices: NotebookExport[];
  disabled: boolean;
}

/** The notebook's export when it has more than one file to give: the same icon, opening a short list. Escape closes the list and nothing else. */
const NotebookExportMenu = ({ choices, disabled }: NotebookExportMenuProps) => {
  const [open, setOpen] = useState<boolean>(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    // Caught on the way down, before the notebook's own Escape leaves the page.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  return (
    <span ref={ref} className="relative flex items-center">
      <button
        data-help="export"
        onClick={() => setOpen((o) => !o)}
        disabled={disabled}
        title={disabled ? "Nothing to export yet" : "Export"}
        aria-label="Export CSV"
        aria-expanded={open}
        className="flex-shrink-0 text-custom-white hover:text-custom-white/80 disabled:opacity-40 disabled:hover:text-custom-white transition-colors rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-custom-white/70"
      >
        <ArrowDownTrayIcon className="w-[18px] h-[18px]" />
      </button>
      {open && (
        <span className="cc-dropdown right-0 z-40 w-[270px] py-1 flex flex-col">
          {choices.map((c) => (
            <button
              key={c.label}
              onClick={() => {
                setOpen(false);
                c.onPick();
              }}
              className="w-full text-left px-3 py-2 hover:bg-fill_soft"
            >
              <span className="block text-[13px] font-semibold text-content">{c.label}</span>
              <span className="block text-[12px] text-content/95">{c.what}</span>
            </button>
          ))}
        </span>
      )}
    </span>
  );
};

export default NotebookExportMenu;
