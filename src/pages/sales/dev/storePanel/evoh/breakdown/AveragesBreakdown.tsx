// Hooks
import { useMemo } from "react";

// Utils
import { costAbovePrice, marginLines } from "./utils";

// Interfaces
import type { EvohGridState } from "../interfaces";

// Components
import RailLine from "../components/RailLine";
import RailSection from "../components/RailSection";
import DeptAverages from "./components/DeptAverages";
import ItemList from "./components/ItemList";

interface AveragesBreakdownProps {
  grid: EvohGridState;
}

/** The averages, taken apart: the margin on hand, each sub dept's own, and the
 *  costs that look wrong. */
const AveragesBreakdown = ({ grid }: AveragesBreakdownProps) => {
  const odd = useMemo(() => costAbovePrice(grid.shown), [grid.shown]);
  return (
    <>
      <RailSection title="Margin on hand">
        {marginLines(grid.totals).map((l) => (
          <RailLine key={l.label} line={l} />
        ))}
      </RailSection>
      <DeptAverages grid={grid} />
      <ItemList title="Cost above sold price" items={odd} onOpen={grid.toggleItem} />
    </>
  );
};

export default AveragesBreakdown;
