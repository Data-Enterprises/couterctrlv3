// Utils
import { onOffLabel, viaLabel, viaTitle } from "../utils";

// Interfaces
import type { Tile } from "../interfaces";

interface TileCountsProps {
  tile: Tile;
}

/** A tile's subscriptions on and off, and how many more get it through a group. */
const TileCounts = ({ tile }: TileCountsProps) => {
  const counts = onOffLabel(tile.rows);
  const via = viaLabel(tile.via);
  return (
    <span className="min-w-0 flex flex-col text-[11px] text-content/95 tabular-nums">
      <span>{counts ?? "No subscribers"}</span>
      {via ? (
        <span className="truncate" title={viaTitle(tile.via)}>
          {via}
        </span>
      ) : null}
    </span>
  );
};

export default TileCounts;
