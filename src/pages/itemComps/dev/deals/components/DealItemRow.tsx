// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { partOf } from "../../utils/deals";
import { amount } from "../../utils/format";

// Interfaces
import type { DealItem } from "../../interfaces";

// Components
import SideDot from "../../components/SideDot";

interface DealItemRowProps {
  item: DealItem;
  selected: boolean;
  onPick: () => void;
}

/** An item in Deals' list: its deal sales, and how much of its sales they were. */
const DealItemRow = ({ item, selected, onPick }: DealItemRowProps) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onPick}
    className={`w-full flex flex-col gap-1.5 pl-2.5 pr-3 py-2.5 text-left text-content tabular-nums border-l-2 border-b border-b-line_hair transition-colors ${
      selected ? "cc-row-selected" : "border-transparent hover:bg-fill_soft"
    }`}
  >
    <span className="w-full flex items-center gap-2 text-[13px] font-semibold">
      <SideDot side={item.side} />
      <span className="flex-1 truncate" title={item.name}>
        {item.name}
      </span>
      <span>{amount(item.deal.sales, "sales")}</span>
    </span>
    <span className="w-full flex items-center gap-2 pl-[18px]">
      <span className="flex-1 h-1.5 rounded-full overflow-hidden bg-fill_track">
        <span
          className={`block h-full ${SIDE_FILL[item.side]}`}
          style={{ width: `${(item.deal.sales / item.sales) * 100}%` }}
        />
      </span>
      <span className="w-[38px] text-right text-[12px]">
        {partOf(item.deal.sales, item.sales)}
      </span>
    </span>
  </button>
);

export default DealItemRow;
