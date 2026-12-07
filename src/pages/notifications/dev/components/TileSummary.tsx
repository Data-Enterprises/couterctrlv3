// Utils
import { RELATED_CAPTION, SCOPE_LABEL } from "../utils";

// Interfaces
import type { Tile } from "../interfaces";

// Components
import AudienceTag from "./AudienceTag";

interface TileSummaryProps {
  tile: Tile;
  /** The Subscribers tab's heading: a larger title, with the version tag. */
  heading?: boolean;
}

/** What a tile sends: its name, version, scope, description, and its groups or topics. */
const TileSummary = ({ tile, heading = false }: TileSummaryProps) => (
  <div className="min-w-0">
    <div className="flex items-center gap-2">
      <h3
        className={`min-w-0 font-semibold text-content truncate ${
          heading ? "text-[15px]" : "text-[12.5px] flex-1"
        }`}
        title={tile.title}
      >
        {tile.title}
      </h3>
      {heading ? <AudienceTag audience={tile.audience} /> : null}
      {tile.scope !== "store" ? (
        <span className="cc-tag text-[10px] bg-fill_muted text-content flex-shrink-0">
          {SCOPE_LABEL[tile.scope]}
        </span>
      ) : null}
    </div>
    {tile.description ? (
      <p className="text-[11px] text-content/95 mt-0.5">{tile.description}</p>
    ) : null}
    {tile.related.length ? (
      <p className="text-[11px] text-content mt-1 truncate" title={tile.related.join(" | ")}>
        <span className="cc-caps text-[10px] mr-1.5">{RELATED_CAPTION[tile.kind]}</span>
        {tile.related.join(" | ")}
      </p>
    ) : null}
  </div>
);

export default TileSummary;
