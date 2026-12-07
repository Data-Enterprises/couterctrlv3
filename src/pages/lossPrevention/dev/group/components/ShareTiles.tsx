// Interfaces
import type { ShareTile } from "../interfaces";

interface ShareTilesProps {
  tiles: ShareTile[];
}

/** The group view's five figure tiles, under its navy title. */
const ShareTiles = ({ tiles }: ShareTilesProps) => (
  <div className="grid grid-cols-5 divide-x divide-brand_navy/15 border-b border-line_hair bg-fill_soft flex-shrink-0">
    {tiles.map((t) => (
      <div key={t.label} className="px-3 py-2.5 min-w-0" title={t.title}>
        <div className="text-[10px] font-bold uppercase tracking-wide text-content/95">{t.label}</div>
        <div className="text-[14px] font-bold text-content truncate mt-0.5">{t.value}</div>
        {t.sub && <div className="text-[10.5px] text-content/95 truncate">{t.sub}</div>}
      </div>
    ))}
  </div>
);

export default ShareTiles;
