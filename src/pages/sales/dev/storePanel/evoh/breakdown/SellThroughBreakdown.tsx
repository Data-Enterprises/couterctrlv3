// Hooks
import { useMemo } from "react";

// Utils
import { bandBars, runningOut, slowest } from "./utils";

// Interfaces
import type { EvohGridState } from "../interfaces";

// Components
import RailSection from "../components/RailSection";
import BreakdownRow from "./components/BreakdownRow";
import ItemList from "./components/ItemList";

interface SellThroughBreakdownProps {
  grid: EvohGridState;
}

/** The sell-through, taken apart: how many items have sold how much, what is
 *  barely moving and what runs out first. */
const SellThroughBreakdown = ({ grid }: SellThroughBreakdownProps) => {
  const { base, shown, pick, setPick } = grid;
  const bands = useMemo(() => bandBars(base), [base]);
  const slow = useMemo(() => slowest(shown), [shown]);
  const soon = useMemo(() => runningOut(shown), [shown]);
  return (
    <>
      <RailSection title="How much has sold">
        <div className="pt-1">
          {bands.map((b) => (
            <BreakdownRow
              key={b.pick}
              row={b}
              bar={b.bar}
              on={pick === b.pick}
              onPick={() => setPick(pick === b.pick ? "all" : b.pick)}
            />
          ))}
        </div>
      </RailSection>
      <ItemList title="Slowest to sell, most value" items={slow} onOpen={grid.toggleItem} />
      <ItemList title="Running out first" items={soon} onOpen={grid.toggleItem} />
    </>
  );
};

export default SellThroughBreakdown;
