// Hooks
import { useLastOpen } from "../hooks";

// Interfaces
import type { EvohGridState, EvohRow } from "../interfaces";

// Components
import ItemProfile from "../item/ItemProfile";
import SlideRail from "./SlideRail";

interface EvohRailProps {
  grid: EvohGridState;
  rows: EvohRow[];
}

/** The tab's one slide-out: the item clicked in the grid. */
const EvohRail = ({ grid, rows }: EvohRailProps) => {
  const shown = useLastOpen(grid.open);
  const item = shown && rows.find((r) => r.code === shown.code);
  return (
    <SlideRail
      open={grid.open !== null}
      title={item?.name ?? ""}
      sub={item ? `${item.code} | ${item.subDept}` : ""}
      onClose={grid.close}
    >
      {item && <ItemProfile key={item.code} row={item} rows={rows} />}
    </SlideRail>
  );
};

export default EvohRail;
