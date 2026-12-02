// Utils
import { HOUR_LIST_WIDTH, HOUR_ROW_COLS, hourGapText, hourTone } from "../utils";

// Interfaces
import type { HourCompareMode, HourCompareRow, HourValues, HourWords } from "../interfaces";

// Components
import HourRow from "./HourRow";

interface HourListProps {
  rows: HourCompareRow[];
  /** Each row's figures in the list's mode. */
  values: HourValues[];
  mode: HourCompareMode;
  words: HourWords;
  picked: number | null;
  onPick: (hour: number) => void;
}

/** The left column, as the Types compare list: an hour a row with its gap and trans gap, each store against its usual under it. */
const HourList = ({ rows, values, mode, words, picked, onPick }: HourListProps) => (
  <div className="flex flex-col min-h-0 border-r border-brand_navy/15" style={{ width: HOUR_LIST_WIDTH }}>
    <div
      className="flex-shrink-0 grid items-center gap-2 px-3 py-1.5 border-b border-brand_navy/15 text-[10px] cc-caps"
      style={{ gridTemplateColumns: HOUR_ROW_COLS }}
    >
      <span />
      <span className="min-w-0">Hour</span>
      <span className="text-right">{mode === "share" ? "Share gap" : `${words.metricName} gap`}</span>
      <span className="text-right">Trans</span>
    </div>
    <div className="flex-1 min-h-0 overflow-auto thin-scrollbar">
      {rows.map((r, i) => (
        <HourRow
          key={r.hour}
          row={r}
          tone={hourTone(values[i], words.better)}
          gapText={hourGapText(values[i], mode, words.unit)}
          gap={values[i].mine - values[i].theirs}
          words={words}
          selected={picked === r.hour}
          onPick={() => onPick(r.hour)}
        />
      ))}
    </div>
  </div>
);

export default HourList;
