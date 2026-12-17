// Interfaces
import type { ReactNode } from "react";

// Components
import { ArrowDownTrayIcon, ArrowUpTrayIcon } from "@heroicons/react/20/solid";

interface ExportFooterProps {
  /** What the download will hold, or what is still to pick. */
  summary: ReactNode;
  disabled: boolean;
  onCancel: () => void;
  onDownload: () => void;
  /** The download button's text, if not "Download CSV". */
  label?: string;
  /** The button sends the file rather than downloading it. */
  upload?: boolean;
}

/** An export window's footer: what will download, Cancel and the download button. */
const ExportFooter = ({ summary, disabled, onCancel, onDownload, label = "Download CSV", upload = false }: ExportFooterProps) => {
  const Icon = upload ? ArrowUpTrayIcon : ArrowDownTrayIcon;
  return (
    <div className="flex items-center gap-2.5 px-5 py-3 bg-fill_soft border-t border-brand_line flex-shrink-0">
      <p className={`flex-1 min-w-0 text-[12.5px] leading-snug ${disabled ? "text-brand_slate" : "font-semibold text-content"}`}>{summary}</p>
      <button
        type="button"
        onClick={onCancel}
        className="h-[38px] cc-btn-outline text-[13px] text-brand_navy bg-custom-white flex-shrink-0"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onDownload}
        disabled={disabled}
        className="h-[38px] inline-flex items-center gap-2 px-4 rounded-lg text-[13px] font-semibold bg-brand_navy hover:bg-brand_navy_hover text-custom-white transition-colors disabled:bg-brand_line_2 disabled:text-brand_navy disabled:cursor-not-allowed flex-shrink-0"
      >
        <Icon className="w-4 h-4" />
        {label}
      </button>
    </div>
  );
};

export default ExportFooter;
