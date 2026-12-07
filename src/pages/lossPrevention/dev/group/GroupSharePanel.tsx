// Hooks
import { useAppDispatch } from "../../../../hooks";
import { useLossPreventionCtx } from "../hooks";
import { useGroupDays } from "../hooks/totals";
import { useGroupShare } from "./hooks";

// Redux
import { setPickedDay, setStoreTab } from "../../../../features/dev/devLossPreventionSlice";

// Utils
import { formatChange } from "../utils";

// Interfaces
import type { Signal } from "../interfaces";

// Components
import DayCardStrip from "../../../../components-dev/DayCardStrip";
import ShareBalance from "./components/ShareBalance";
import ShareTiles from "./components/ShareTiles";

interface GroupSharePanelProps {
  onOpenStore: (row: Signal) => void;
}

/** The right side on a group search before a store is opened: each store's share of the group's exceptions
 *  against its usual share, the Loss Prevention reading of Sales' share of group sales. */
const GroupSharePanel = ({ onOpenStore }: GroupSharePanelProps) => {
  const dispatch = useAppDispatch();
  const { pickedDay } = useLossPreventionCtx();
  useGroupDays(true);
  const { graded, share, days, tiles, threshold } = useGroupShare();

  return (
    <div className="cc-panel shadow-sm h-full">
      <div className="flex items-center justify-center px-4 py-3 flex-shrink-0 bg-brand_navy">
        <span className="cc-navy-title text-[13px] truncate">Share of group exceptions</span>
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
          <div className="px-4 py-2 text-[12px] text-content/95 border-b border-line_hair">Reading the days&hellip;</div>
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
