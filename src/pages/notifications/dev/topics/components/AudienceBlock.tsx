// Utils
import { BLOCK_TITLE } from "../../utils";
import { BLOCK_HEAD, blockSummary, emptyBlock } from "../utils";

// Interfaces
import type { Audience } from "../../../../../interfaces/notifications";
import type { AudienceTiles } from "../../interfaces";

// Components
import TileGrid from "./TileGrid";

interface AudienceBlockProps {
  audience: Audience;
  tiles: AudienceTiles;
  /** The search is narrowing the tiles. */
  searching: boolean;
}

/** One audience's block: its heading and count, its topic tiles, then its group tiles. */
const AudienceBlock = ({ audience, tiles, searching }: AudienceBlockProps) => (
  <section
    aria-label={BLOCK_TITLE[audience]}
    className="rounded-xl border border-line_field flex-shrink-0"
  >
    <div
      className={`flex items-baseline gap-3 px-4 py-2.5 border-b border-line_hair rounded-t-xl ${BLOCK_HEAD[audience]}`}
    >
      <h2 className="text-[13px] font-semibold text-content">
        {BLOCK_TITLE[audience]}
      </h2>
      <span className="text-[11px] text-content/95 tabular-nums">
        {blockSummary(tiles)}
      </span>
    </div>
    {tiles.topics.length || tiles.groups.length ? (
      <div className="p-3 flex flex-col gap-4">
        {tiles.topics.length ? (
          <TileGrid caption="Topics" tiles={tiles.topics} />
        ) : null}
        {tiles.groups.length ? (
          <TileGrid caption="Topic groups" tiles={tiles.groups} />
        ) : null}
      </div>
    ) : (
      <div className="px-4 py-6 text-center text-[12px] text-content/95">
        {emptyBlock(audience, searching)}
      </div>
    )}
  </section>
);

export default AudienceBlock;
