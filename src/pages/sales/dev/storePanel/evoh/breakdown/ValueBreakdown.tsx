// Hooks
import { useMemo } from "react";

// Utils
import { pickRows } from "../utils";
import { deptBars, valueLines } from "./utils";

// Interfaces
import type { EvohGridState } from "../interfaces";

// Components
import RailLine from "../components/RailLine";
import RailSection from "../components/RailSection";
import DeptBars from "./components/DeptBars";

interface ValueBreakdownProps {
  grid: EvohGridState;
}

/** The value on hand, taken apart: the sum, where it sits, and the sub depts
 *  whose items have no receiver. */
const ValueBreakdown = ({ grid }: ValueBreakdownProps) => {
  const { everyDept, totals } = grid;
  const left = useMemo(() => deptBars(pickRows(everyDept, "left")), [everyDept]);
  const none = useMemo(() => deptBars(pickRows(everyDept, "none")), [everyDept]);
  return (
    <>
      <RailSection title="How it adds up">
        {valueLines(totals).map((l) => (
          <RailLine key={l.label} line={l} />
        ))}
      </RailSection>
      <DeptBars title="Value by sub dept" bars={left} pick="left" bar="bg-brand_navy" grid={grid} />
      <DeptBars
        title="No receiver, by sub dept"
        bars={none}
        pick="none"
        bar="bg-severity_watch_text"
        grid={grid}
      />
    </>
  );
};

export default ValueBreakdown;
