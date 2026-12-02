// Utils
import { HOUR_LIST_WIDTH, HOUR_ROW_COLS, hourGapText, hourTone } from "../utils";

// Interfaces
import type { HourCompareMode, HourCompareRow, HourValues, HourWords } from "../interfaces";

// Components
import HourBarRow from "./HourBarRow";

interface HourListProps {
  rows: HourCompareRow[];
  /** Each row's figures in the list's mode. */
  values: HourValues[];
  mode: HourCompareMode;
  words: HourWords;
  picked: number | null;
  onPick: (hour: number) => void;
}

/** The left column: an hour a row, both stores on one scale with their usual ticked, the gap on the right. */
const HourList = ({ rows, values, mode, words, picked, onPick }: HourListProps) => {
  const max = Math.max(1, ...values.flatMap((v) => [v.mine, v.theirs, v.mineUsual ?? 0, v.theirsUsual ?? 0]));
  return (
    <div className="flex flex-col min-h-0 border-r border-brand_navy/15" style={{ width: HOUR_LIST_WIDTH }}>
      <div
        className="flex-shrink-0 grid items-center py-1.5 border-b border-brand_navy/15 text-[10px] cc-caps"
        style={{ gridTemplateColumns: HOUR_ROW_COLS }}
      >
        <span className="pl-3">Hour</span>
        <span className="flex items-center gap-2 px-3 min-w-0">
          <span className="truncate">
            {words.metricName} | {words.mineShort} over {words.theirsShort}
          </span>
          <span className="flex-1" />
          <span className="flex items-center gap-1 flex-shrink-0">
            <span className="w-3 border-t-2 border-content" />
            {words.usualWord}
          </span>
        </span>
        <span className="pr-3 text-right">Gap</span>
      </div>
      <div className="flex-1 min-h-0 overflow-auto thin-scrollbar">
        {rows.map((r, i) => (
          <HourBarRow
            key={r.hour}
            label={r.label}
            values={values[i]}
            max={max}
            tone={hourTone(values[i], words.better)}
            gapText={hourGapText(values[i], mode, words.unit)}
            selected={picked === r.hour}
            onPick={() => onPick(r.hour)}
          />
        ))}
      </div>
    </div>
  );
};

export default HourList;
