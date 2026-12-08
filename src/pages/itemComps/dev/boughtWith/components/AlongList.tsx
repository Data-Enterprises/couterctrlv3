// Hooks
import { useSideNames } from "../../hooks/report";

// Utils
import { CARD, SIDES } from "../../utils";
import { leanOf } from "../../utils/along";
import { leanText, shareText } from "../utils";

// Interfaces
import type { AlongItem, AlongSort } from "../../interfaces";

// Components
import PairButton from "../../components/PairButton";
import PairHead from "../../components/PairHead";
import Segments from "../../components/Segments";

interface AlongListProps {
  items: AlongItem[];
  /** The code of the item showing beside it. */
  open: string | undefined;
  sort: AlongSort;
  onSort: (sort: AlongSort) => void;
  onPick: (code: string) => void;
}

/** The items in the same carts, each with its share of both lists' carts and which it leans to. */
const AlongList = ({ items, open, sort, onSort, onPick }: AlongListProps) => {
  const names = useSideNames();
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
        {items.map((i) => (
          <PairButton
            key={i.code}
            row={{
              key: i.code,
              label: i.name,
              sub: `${leanOf(i.share) ? "Leans " : ""}${leanText(i.share, names)}`,
              values: {
                A: { text: shareText(i.share.A), up: null },
                B: { text: shareText(i.share.B), up: null },
              },
            }}
            selected={i.code === open}
            onPick={() => onPick(i.code)}
          />
        ))}
      </div>
    </div>
  );
};

export default AlongList;
