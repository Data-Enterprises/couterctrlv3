// Utils
import { money, percent } from "../../utils/format";
import { deptStanding } from "../utils";

// Interfaces
import type { EvohRow } from "../../interfaces";

// Components
import RailSection from "../../components/RailSection";

interface DeptShareProps {
  row: EvohRow;
  rows: EvohRow[];
}

/** How much of its sub dept's value on hand the item is. Nothing to show for an
 *  item with no stock left. */
const DeptShare = ({ row, rows }: DeptShareProps) => {
  const at = deptStanding(row, rows);
  if (!at) return null;
  return (
    <RailSection
      title={`In ${row.subDept}`}
      aside={`#${at.rank.toLocaleString("en-US")} of ${at.items.toLocaleString("en-US")} in stock`}
    >
      <div className="flex justify-between gap-2 pt-1.5 text-[13px] tabular-nums">
        <span className="min-w-0 truncate">Share of its {money(at.value)} on hand</span>
        <span className="font-semibold">{percent(at.share, 1)}</span>
      </div>
      <div className="h-1.5 mt-1.5 rounded-full overflow-hidden bg-fill_track">
        <div
          className="h-full rounded-full bg-brand_navy cc-bar-x"
          style={{ width: `${at.share}%` }}
        />
      </div>
    </RailSection>
  );
};

export default DeptShare;
