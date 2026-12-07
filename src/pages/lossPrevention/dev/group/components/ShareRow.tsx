// Utils
import { BAND_TONE, pointsText, SHARE_COLS, widthOf } from "../utils";

// Interfaces
import type { ShareRow as ShareRowData } from "../../interfaces";

interface ShareRowProps {
  row: ShareRowData;
  /** The bars' scale, in percent of the group. */
  ceiling: number;
  /** What the share move was worth, signed and formatted. */
  worth: string;
  selected: boolean;
  onPick: () => void;
}

/** One store in the share list: its name, its share bar against the share it usually takes, and its share, change and worth. */
const ShareRow = ({ row, ceiling, worth, selected, onPick }: ShareRowProps) => (
  <button
    onClick={onPick}
    className={`w-full grid items-center gap-2 px-1 py-2.5 border-l-2 border-b border-b-line_hair text-left transition-colors ${
      selected ? "cc-row-selected" : "border-transparent hover:bg-fill_soft"
    }`}
    style={{ gridTemplateColumns: SHARE_COLS }}
  >
    <span className="min-w-0 text-[12px] font-medium text-content truncate">{row.label}</span>
    <span className="relative h-4 rounded bg-bkg block">
      <span
        className={`absolute left-0 top-0 bottom-0 rounded-l ${BAND_TONE[row.band].bar}`}
        style={{ width: widthOf(row.share, ceiling) }}
      />
      <span className="absolute -top-0.5 -bottom-0.5 w-0.5 bg-content" style={{ left: widthOf(row.usualShare, ceiling) }} />
    </span>
    <span className="flex justify-end">
      <span className="text-[12.5px] font-semibold px-1.5 py-1 rounded text-center whitespace-nowrap tabular-nums bg-fill_muted text-content">
        {row.share.toFixed(1)}%
      </span>
    </span>
    <span className="flex justify-end">
      <span className={`text-[12.5px] font-semibold px-1.5 py-1 rounded text-center whitespace-nowrap tabular-nums ${BAND_TONE[row.band].pill}`}>
        {pointsText(row.change)}
      </span>
    </span>
    <span className="flex justify-end">
      <span className={`text-[12.5px] font-semibold px-1.5 py-1 rounded text-center whitespace-nowrap tabular-nums ${BAND_TONE[row.band].pill}`}>
        {worth}
      </span>
    </span>
  </button>
);

export default ShareRow;
