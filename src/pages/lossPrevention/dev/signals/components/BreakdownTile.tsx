// Interfaces
import type { BreakdownTile as Tile } from "../../interfaces";

interface BreakdownTileProps {
  tile: Tile;
}

/** One "Where it breaks down" check: red with a cross when it flags, green with a tick when it doesn't. */
const BreakdownTile = ({ tile }: BreakdownTileProps) => (
  <div className={`rounded-md px-2.5 py-2 ${tile.fails ? "bg-delta_negative_bg" : "bg-delta_positive_bg"}`}>
    <div className="text-[10px] cc-caps-strong">
      {tile.label} {tile.fails ? "✗" : "✓"}
    </div>
    <div className="text-[12.5px] font-semibold text-content">{tile.value}</div>
  </div>
);

export default BreakdownTile;
