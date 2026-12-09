// Hooks
import { useSideNames } from "../../hooks/report";

// Utils
import { CARD, SIDES } from "../../utils";
import { alongMoved } from "../../utils/along";
import { listedLean, shareText, stoppedLean } from "../utils";

// Interfaces
import type { AlongItem, AlongSort, LoadState } from "../../interfaces";

// Components
import PairButton from "../../components/PairButton";
import PairHead from "../../components/PairHead";
import Segments from "../../components/Segments";
import StoppedHead from "../../components/StoppedHead";

interface AlongListProps {
  items: AlongItem[];
  /** What was in the carts only in the weeks before, listed after them. */
  stopped: AlongItem[];
  /** Whether the prior weeks are in, for each item's change. */
  prior: LoadState;
  /** The code of the item showing beside it. */
  open: string | undefined;
  sort: AlongSort;
  onSort: (sort: AlongSort) => void;
  onPick: (code: string) => void;
}

/** The items in the same carts, each with its share of both lists' carts and which it leans to, then the ones that stopped. */
const AlongList = ({
  items,
  stopped,
  prior,
  open,
  sort,
  onSort,
  onPick,
}: AlongListProps) => {
  const names = useSideNames();
  const row = (i: AlongItem, sub: string) => (
    <PairButton
      key={i.code}
      row={{
        key: i.code,
        label: i.name,
        sub,
        values: {
          A: { text: shareText(i.share.A), up: null },
          B: { text: shareText(i.share.B), up: null },
        },
        changes: alongMoved(i, prior),
      }}
      selected={i.code === open}
      onPick={() => onPick(i.code)}
    />
  );
  return (
    <div
      className={`w-[44%] max-w-[400px] flex-shrink-0 flex flex-col min-h-0 overflow-hidden ${CARD}`}
      data-help="along-items"
    >
      <div className="flex items-baseline gap-2 px-3.5 pt-2.5">
        <span className="whitespace-nowrap text-[14px] font-bold">
          In the same baskets
        </span>
        <span className="truncate text-[12px]">
          share of each list's baskets
        </span>
      </div>
      <div className="flex px-3.5 pt-2 pb-1">
        <Segments
          label="Which items"
          options={[
            { value: "common", label: "Most common" },
            ...SIDES.map((s) => ({ value: s, label: `Leans ${names[s]}` })),
          ]}
          value={sort}
          onPick={onSort}
        />
      </div>
      <PairHead label="Item" />
      <div className="cc-scroll">
        {items.map((i) => row(i, listedLean(i.share, names)))}
        {stopped.length > 0 && (
          <>
            <StoppedHead count={stopped.length} did="In the baskets" />
            {stopped.map((i) => row(i, stoppedLean(i, names)))}
          </>
        )}
      </div>
    </div>
  );
};

export default AlongList;
