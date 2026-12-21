// Hooks
import { useLastOpen } from "../hooks";

// Utils
import { breakdownHead } from "../breakdown/utils";

// Interfaces
import type { EvohGridState, EvohRow } from "../interfaces";

// Components
import AveragesBreakdown from "../breakdown/AveragesBreakdown";
import SellThroughBreakdown from "../breakdown/SellThroughBreakdown";
import ValueBreakdown from "../breakdown/ValueBreakdown";
import ItemProfile from "../item/ItemProfile";
import SlideRail from "./SlideRail";

interface EvohRailProps {
  grid: EvohGridState;
  rows: EvohRow[];
}

/** The tab's one slide-out: a card's breakdown, or the item clicked in the grid
 *  or in a breakdown. */
const EvohRail = ({ grid, rows }: EvohRailProps) => {
  const shown = useLastOpen(grid.open);
  const item = shown?.show === "item" ? rows.find((r) => r.code === shown.code) : undefined;
  const head = item
    ? { title: item.name, sub: `${item.code} | ${item.subDept}` }
    : shown && shown.show !== "item"
      ? breakdownHead(shown.show, grid.totals)
      : { title: "", sub: "" };
  return (
    <SlideRail open={grid.open !== null} {...head} wide={!item} onClose={grid.close}>
      {item && (
        <ItemProfile
          key={item.code}
          row={item}
          rows={rows}
          helpAnchor="evoh-item"
          open={grid.open !== null}
        />
      )}
      {shown?.show === "value" && <ValueBreakdown grid={grid} />}
      {shown?.show === "averages" && <AveragesBreakdown grid={grid} />}
      {shown?.show === "sellThrough" && <SellThroughBreakdown grid={grid} />}
    </SlideRail>
  );
};

export default EvohRail;
