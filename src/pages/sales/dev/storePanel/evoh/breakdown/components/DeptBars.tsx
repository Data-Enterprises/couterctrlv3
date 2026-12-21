// Hooks
import { useState } from "react";

// Utils
import { FIRST_DEPTS } from "../utils";

// Interfaces
import type { EvohGridState, EvohPick } from "../../interfaces";
import type { BreakdownBar } from "../interfaces";

// Components
import RailSection from "../../components/RailSection";
import BreakdownRow from "./BreakdownRow";
import ShowAllButton from "./ShowAllButton";

interface DeptBarsProps {
  title: string;
  bars: BreakdownBar[];
  /** Which of a sub dept's items the bars are of, so a click lists those. */
  pick: EvohPick;
  bar: string;
  grid: EvohGridState;
}

/** A bar a sub dept. Left out when there are none. */
const DeptBars = ({ title, bars, pick, bar, grid }: DeptBarsProps) => {
  const [all, setAll] = useState<boolean>(false);
  const { view, setFilter } = grid;
  if (bars.length === 0) return null;
  return (
    <RailSection title={title}>
      <div className="pt-1">
        {(all ? bars : bars.slice(0, FIRST_DEPTS)).map((b) => {
          const on = view.pick === pick && view.depts.length === 1 && view.depts[0] === b.label;
          return (
            <BreakdownRow
              key={b.label}
              row={b}
              bar={bar}
              on={on}
              onPick={() =>
                setFilter(on ? { depts: [], pick: "all" } : { depts: [b.label], pick })
              }
            />
          );
        })}
        {bars.length > FIRST_DEPTS && (
          <ShowAllButton total={bars.length} all={all} onToggle={() => setAll(!all)} />
        )}
      </div>
    </RailSection>
  );
};

export default DeptBars;
