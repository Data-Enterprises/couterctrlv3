// Interfaces
import type {
  SuggestedItem,
  SuggestedGroupRow,
  SuggestedNotSelling,
} from "../../../../../interfaces";

/** The export's presets. */
export type PresetId =
  | "storeOrder"
  | "actions"
  | "sheet"
  | "production"
  | "notSelling"
  | "rollup";

/** One ready-made dataset, with how many rows it holds. */
export interface SuggestedPreset {
  id: PresetId;
  label: string;
  description: string;
  note: string;
}

/** What the page hands its export. */
export interface SuggestedExportProps {
  onClose: () => void;
  /** Every scale item in the active store, all departments. */
  items: SuggestedItem[];
  /** Just the department on screen, with its column filters applied — what the
   *  buyer is actually looking at, which is what the Order Sheet has to be. */
  sheetItems: SuggestedItem[];
  /** Every store x department row behind the tree. */
  groupRows: SuggestedGroupRow[];
  /** The active store's dead / stopped / declining set, when it was asked for. */
  notSelling: SuggestedNotSelling | null;
  storeLabel: string;
  /** Null when no department is selected — the store overview is open. */
  departmentLabel: string | null;
  coverWindow: { start: string; end: string } | null;
  /** `leadDays + coverDays`, off the response. Every rhythm sentence is argued
   *  against it, so the export has to carry the same figure the screen used. */
  cycleDays: number;
}
