// Hooks
import { useMemo, useState, type ReactNode } from "react";

// Utils
import { hourValues, hoursSummary, worstHour } from "./utils";

// Interfaces
import type { HourBreakdown, HourCompareMode, HourCompareRow, HourWords } from "./interfaces";

// Components
import CompareHead from "../CompareHead";
import HourList from "./components/HourList";
import HourModeSwitch from "./components/HourModeSwitch";
import HourReport from "./components/HourReport";
import HoursSummaryStrip from "./components/HoursSummaryStrip";

interface HoursCompareViewProps {
  rows: HourCompareRow[];
  mineName: string;
  theirsName: string;
  words: HourWords;
  /** The page's words for the two modes. */
  modeLabels: Record<HourCompareMode, string>;
  /** The page's ? button. */
  info?: ReactNode;
  /** A filter the page narrows the hours with (LP's exception type), beside Back. */
  filter?: ReactNode;
  /** The page's way in from the picked hour, beside its checks. */
  action?: ReactNode;
  /** The picked hour broken down, where the page has the figures for it. */
  breakdownOf?: (hour: number) => HourBreakdown | null;
  footNote: string;
  onBack: () => void;
}

/**
 * The Hours tab in compare mode, one view for every page that has one: Back with the page's filter and who the store
 * is measured against, what the hours add up to in a KPI strip, an hour a row on the left, and the picked hour as a report on the right. Opens on
 * the hour the open store is furthest on the wrong side.
 */
const HoursCompareView = ({
  rows,
  mineName,
  theirsName,
  words,
  modeLabels,
  info,
  filter,
  action,
  breakdownOf,
  footNote,
  onBack,
}: HoursCompareViewProps) => {
  const [mode, setMode] = useState<HourCompareMode>("totals");
  const [picked, setPicked] = useState<number | null>(null);

  const values = useMemo(() => hourValues(rows, mode), [rows, mode]);
  const shares = useMemo(() => hourValues(rows, "share"), [rows]);
  const totals = useMemo(() => hourValues(rows, "totals"), [rows]);
  const summary = useMemo(() => hoursSummary(rows, words), [rows, words]);
  const focusHour = rows.some((r) => r.hour === picked) ? picked : worstHour(rows, totals, words.better);
  const focusAt = rows.findIndex((r) => r.hour === focusHour);

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <CompareHead
        onBack={onBack}
        headline={filter ?? null}
        vsName={theirsName}
        right={
          <>
            <HourModeSwitch labels={modeLabels} mode={mode} onMode={setMode} />
            {info}
          </>
        }
      />
      <HoursSummaryStrip cells={summary} />

      {!rows.length ? (
        <div className="flex-1 flex items-center justify-center px-4 text-center text-[12.5px] text-content/95">
          Neither store recorded hours in this window.
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex">
          <HourList rows={rows} values={values} mode={mode} words={words} picked={focusHour} onPick={setPicked} />
          {focusAt >= 0 && (
            <HourReport
              row={rows[focusAt]}
              share={shares[focusAt]}
              words={words}
              mineName={mineName}
              theirsName={theirsName}
              action={action}
              breakdown={breakdownOf ? breakdownOf(rows[focusAt].hour) : null}
              footNote={footNote}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default HoursCompareView;
