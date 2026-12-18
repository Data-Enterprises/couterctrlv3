// Hooks
import { useRef, type ReactNode } from "react";

// Interfaces
import type { ExportMode } from "./interfaces";

// Components
import ExportFooter from "./components/ExportFooter";
import ExportHeader from "./components/ExportHeader";
import ModeBar from "./components/ModeBar";

interface ExportWindowProps {
  /** The window's title, if not "Export CSV". */
  title?: string;
  /** What is being exported, in a line. */
  subtitle: string;
  onClose: () => void;
  mode?: ExportMode;
  /** Left out when the export has no Custom side. */
  onMode?: (mode: ExportMode) => void;
  /** What the download will hold, or what is still to pick. */
  summary: ReactNode;
  disabled: boolean;
  onDownload: () => void;
  /** The download button's text, if not "Download CSV". */
  label?: string;
  /** The button sends the file to the server rather than downloading it. */
  upload?: boolean;
  /** False for exports that don't close on a click outside. */
  closeOnBackdrop?: boolean;
  children: ReactNode;
}

/** Every dev page's export window: the navy title, the Presets / Custom switch, the page's own choices, and what will download with its button. Presets is snug around its list, up to the height of Custom; Custom is wide for its preview and holds its size as columns are picked. */
const ExportWindow = ({
  title = "Export CSV",
  subtitle,
  onClose,
  mode = "presets",
  onMode,
  summary,
  disabled,
  onDownload,
  label,
  upload,
  closeOnBackdrop = true,
  children,
}: ExportWindowProps) => {
  // A drag that starts in the window and ends outside it is not a click outside.
  const pressedOutside = useRef<boolean>(false);

  return (
    <div
      className="cc-modal-backdrop z-50 p-4"
      onMouseDown={(e) => {
        pressedOutside.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (closeOnBackdrop && pressedOutside.current && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-label={title}
        className={`cc-panel shadow-xl max-w-full max-h-[min(100%,720px)] ${mode === "custom" ? "w-[1140px] h-[720px]" : "w-[600px]"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <ExportHeader title={title} subtitle={subtitle} onClose={onClose} />
        {onMode && <ModeBar mode={mode} onMode={onMode} />}
        {mode === "custom" ? children : <div className="cc-scroll px-5 pt-2.5 pb-4 space-y-4">{children}</div>}
        <ExportFooter summary={summary} disabled={disabled} onCancel={onClose} onDownload={onDownload} label={label} upload={upload} />
      </div>
    </div>
  );
};

export default ExportWindow;
