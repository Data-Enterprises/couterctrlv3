// Hooks
import { useNotificationsCtx } from "../hooks";

// Utils
import { pickTile } from "./utils";

// Interfaces
import type { TileBlocks } from "../interfaces";

// Components
import TopicList from "./components/TopicList";
import SubscriberPane from "./components/SubscriberPane";

interface SubscribersTabProps {
  tiles: TileBlocks;
  /** The search is narrowing the list. */
  searching: boolean;
}

/** The Subscribers tab: every topic down the side, and the picked one's subscribers beside it. */
const SubscribersTab = ({ tiles, searching }: SubscribersTabProps) => {
  const ctx = useNotificationsCtx();
  const selected = pickTile(tiles, ctx.selectedKey);

  return (
    <div className="flex-1 min-h-0 flex">
      <TopicList
        tiles={tiles}
        selectedKey={selected?.key ?? null}
        searching={searching}
      />
      {selected ? <SubscriberPane tile={selected} /> : null}
    </div>
  );
};

export default SubscribersTab;
