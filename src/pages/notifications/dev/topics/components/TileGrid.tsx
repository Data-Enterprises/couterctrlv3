// Utils
import { TILE_GRID } from "../../utils";

// Interfaces
import type { Tile } from "../../interfaces";

// Components
import TopicTile from "./TopicTile";

interface TileGridProps {
  caption: string;
  tiles: Tile[];
}

/** A captioned grid of tiles: a block's topics, or its groups. */
const TileGrid = ({ caption, tiles }: TileGridProps) => (
  <div>
    <div className="cc-caps text-[10.5px] mb-1.5">{caption}</div>
    <div className={TILE_GRID}>
      {tiles.map((tile) => (
        <TopicTile key={tile.key} tile={tile} />
      ))}
    </div>
  </div>
);

export default TileGrid;
