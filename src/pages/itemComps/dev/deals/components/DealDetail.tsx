// Hooks
import { useWeekLoad } from "../../hooks/report";
import { useDealDetail } from "../hooks";

// Utils
import { CARD } from "../../utils";
import { WEEKS } from "../../utils/weeks";
import { dealFigures } from "../utils";

// Interfaces
import type { DealItem } from "../../interfaces";

// Components
import Figures from "../../components/Figures";
import SideDot from "../../components/SideDot";
import DealCarousel from "./DealCarousel";

interface DealDetailProps {
  item: DealItem;
}

/** The open item: what it sold and at what price, then the carousel by week, price and store. */
const DealDetail = ({ item }: DealDetailProps) => {
  const { state } = useWeekLoad();
  const { weeks, stores } = useDealDetail(item.code);
  const before = weeks.prior.reduce((t, w) => t + w.deal + w.rest, 0);

  return (
    <div
      className={`flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden text-content ${CARD}`}
      data-help="deal-prices"
    >
      <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-line_hair flex-shrink-0 text-[12px]">
        <SideDot side={item.side} />
        <span className="truncate text-[16px] font-bold">{item.name}</span>
        <span className="tabular-nums">{item.code}</span>
        <div className="flex-1" />
        <span className="whitespace-nowrap">Last {WEEKS} weeks</span>
      </div>
      <Figures figures={dealFigures(item, before, state)} />
      <div className="flex-1 min-h-0">
        <DealCarousel item={item} weeks={weeks} stores={stores} />
      </div>
    </div>
  );
};

export default DealDetail;
