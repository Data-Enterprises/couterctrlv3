// Utils
import { EXPORT_HEIGHT, EXPORT_WIDTH } from "../utils";

// Interfaces
import type { ReactNode } from "react";
import type { ExportMode } from "../interfaces";

// Components
import ResizableModalShell from "./ResizableModalShell";

interface ExportModalShellProps {
  onClose: () => void;
  /** localStorage key, one per page; each side of the window keeps its own size under it. */
  storageKey: string;
  mode: ExportMode;
  /** False for exports that don't close on a click outside. */
  closeOnBackdrop?: boolean;
  children: ReactNode;
}

/** An export window sized for the side it shows: snug around the Presets list, wide for Custom's preview. Its height follows what is in it, and a size the user drags is kept for that side only. */
const ExportModalShell = ({ onClose, storageKey, mode, closeOnBackdrop, children }: ExportModalShellProps) => (
  <ResizableModalShell
    onClose={onClose}
    storageKey={`${storageKey}:${mode}`}
    defaultWidth={EXPORT_WIDTH[mode]}
    defaultHeight={EXPORT_HEIGHT}
    closeOnBackdrop={closeOnBackdrop}
  >
    {children}
  </ResizableModalShell>
);

export default ExportModalShell;
