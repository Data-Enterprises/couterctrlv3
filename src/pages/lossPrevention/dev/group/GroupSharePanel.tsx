// Hooks
import { useAppDispatch } from "../../../../hooks";
import { useLossPreventionCtx } from "../hooks";
import { useGroupDays } from "../hooks/totals";
import { useGroupShare } from "./hooks";

// Redux
import { setPickedDay, setStoreTab } from "../../../../features/dev/devLossPreventionSlice";

// Utils
import { downloadCsv, rowsToCsv } from "../../../../utils/csvExport";
import { formatChange } from "../utils";
import { csvName } from "../utils/csv";
import { storesTable } from "./utils";

// Interfaces
import type { Signal } from "../interfaces";

// Components
import { ArrowDownTrayIcon } from "@heroicons/react/20/solid";
import DayCardStrip from "../../../../components-dev/DayCardStrip";
import Bar from "../../../../components-dev/skeleton/Bar";
import SkeletonStatus from "../../../../components-dev/skeleton/SkeletonStatus";
import PopupTipButton from "../../../../components-dev/PopupTipButton";
import ShareBalance from "./components/ShareBalance";
import ShareTiles from "./components/ShareTiles";

interface GroupSharePanelProps {
  onOpenStore: (row: Signal) => void;
}

/** The right side on a group search before a store is opened: each store's share of the group's exceptions
 *  against its usual share, the Loss Prevention reading of Sales' share of group sales. */
const GroupSharePanel = ({ onOpenStore }: GroupSharePanelProps) => {
  const dispatch = useAppDispatch();
  const { pickedDay, groupDays, typeFilter, metric, params } = useLossPreventionCtx();
  const daysFailed = useGroupDays(true);
  const { graded, share, days, tiles, threshold } = useGroupShare();
  // The rows read a picked day only once the days are in; until then they, and the file, are the week's.
  const exportStores = () => {
    const { head, rows } = storesTable(graded, share, metric);
    downloadCsv(rowsToCsv(head, rows), csvName("group", typeFilter, (groupDays && pickedDay) || params.lpEnd, "stores"));
  };

  return (
    <div className="cc-panel shadow-sm h-full">
      <div className="cc-phone-header flex-shrink-0">
        <span />
        <span className="cc-navy-title text-[13px] truncate">Share of group exceptions</span>
        <span data-help="export" className="justify-self-end flex items-center">
          {graded.length > 0 && (
            <PopupTipButton label="Export stores CSV" onClick={exportStores}>
              <ArrowDownTrayIcon className="w-4 h-4" />
            </PopupTipButton>
          )}
        </span>
      </div>

      <ShareTiles tiles={tiles} />

      <div className="flex-shrink-0">
        {days ? (
          <DayCardStrip
            days={days.days}
            weekValue={days.weekValue}
            weekDelta={days.weekDelta}
            selected={pickedDay ?? ""}
            onSelect={(iso) => dispatch(setPickedDay(iso || null))}
            weekDeltaBasis="usual"
            higherIsWorse
            dayOnDateLine
            formatDelta={formatChange}
          />
        ) : (
          daysFailed ? (
            <div className="px-4 py-2 text-[12px] text-content/95 border-b border-line_hair">The days could not be read. Search again to retry.</div>
          ) : (
            <div aria-busy="true" className="flex gap-2 px-4 py-2 border-b border-line_hair">
              <SkeletonStatus label="Reading the days" />
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} className="flex-1 min-w-0">
                  <Bar h={44} />
                </span>
              ))}
            </div>
          )
        )}
      </div>

      <ShareBalance
        rows={share}
        threshold={threshold}
        onOpenStore={(key) => {
          const row = graded.find((r) => r.key === key);
          // Opens on Compare, as Sales' group view does.
          if (row) {
            onOpenStore(row);
            dispatch(setStoreTab("compare"));
          }
        }}
      />
    </div>
  );
};

export default GroupSharePanel;
