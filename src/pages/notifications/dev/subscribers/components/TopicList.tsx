// Hooks
import { useNotificationsCtx } from "../../hooks";

// Redux
import { selectTile } from "../../../../../features/dev/devNotificationsSlice";

// Utils
import { BLOCK_TITLE } from "../../utils";
import { emptyList, listSections } from "../utils";

// Interfaces
import type { TileBlocks } from "../../interfaces";

// Components
import TopicListRow from "./TopicListRow";

interface TopicListProps {
  tiles: TileBlocks;
  selectedKey: string | null;
  /** The search is narrowing the list. */
  searching: boolean;
}

/** Every topic and group down the side, customer emails then developer emails. */
const TopicList = ({ tiles, selectedKey, searching }: TopicListProps) => {
  const ctx = useNotificationsCtx();
  const sections = listSections(tiles);

  return (
    <nav
      aria-label="Topics"
      className="w-72 border-r border-line_hair flex-shrink-0 flex flex-col min-h-0 bg-fill_soft"
    >
      <div className="cc-scroll">
        {sections.map((s) => (
          <div key={s.audience} className="pb-1">
            <div className="cc-caps text-[10.5px] px-3 pt-3 pb-1.5">
              {BLOCK_TITLE[s.audience]}
            </div>
            {s.tiles.map((tile) => (
              <TopicListRow
                key={tile.key}
                tile={tile}
                selected={tile.key === selectedKey}
                onPick={() => ctx.dispatch(selectTile(tile.key))}
              />
            ))}
          </div>
        ))}
        {!sections.length ? (
          <div className="p-4 text-[11px] text-content text-center">
            {emptyList(searching)}
          </div>
        ) : null}
      </div>
    </nav>
  );
};

export default TopicList;
