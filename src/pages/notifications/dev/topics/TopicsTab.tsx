// Hooks
import { useNotificationsCtx } from "../hooks";

// Interfaces
import type { TileBlocks } from "../interfaces";

// Components
import AudienceBlock from "./components/AudienceBlock";

interface TopicsTabProps {
  tiles: TileBlocks;
  /** The search is narrowing the tiles. */
  searching: boolean;
}

/**
 * The Topics tab: customer emails and developer emails as separate blocks of
 * tiles. The developer block is the developer level's alone.
 */
const TopicsTab = ({ tiles, searching }: TopicsTabProps) => {
  const ctx = useNotificationsCtx();
  return (
    <div className="cc-scroll p-4 flex flex-col gap-4">
      <AudienceBlock audience="customer" tiles={tiles.customer} searching={searching} />
      {ctx.developer ? (
        <AudienceBlock audience="developer" tiles={tiles.developer} searching={searching} />
      ) : null}
    </div>
  );
};

export default TopicsTab;
