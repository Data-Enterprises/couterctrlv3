// Utils
import { CARD } from "../../utils";
import { WEEKS } from "../../utils/weeks";
import { dealFigures } from "../utils";

// Interfaces
import type { DealItem } from "../interfaces";

// Components
import Figures from "../../components/Figures";
import SideDot from "../../components/SideDot";
import PriceTable from "./PriceTable";

interface DealDetailProps {
  item: DealItem;
}

/** The open item: its regular and deal prices, how much of it went on deal, and what each price did. */
const DealDetail = ({ item }: DealDetailProps) => (
  <div className="flex-1 min-w-0 min-h-0 flex flex-col gap-3.5 text-content" data-help="deal-prices">
    <div className="flex items-center gap-2.5 flex-shrink-0 text-[12px]">
      <SideDot side={item.side} />
      <span className="truncate text-[16px] font-bold">{item.name}</span>
      <span className="tabular-nums">{item.code}</span>
      <div className="flex-1" />
      <span className="whitespace-nowrap">Last {WEEKS} weeks</span>
    </div>
    <Figures className={CARD} figures={dealFigures(item)} />
    <PriceTable item={item} />
  </div>
);

export default DealDetail;
