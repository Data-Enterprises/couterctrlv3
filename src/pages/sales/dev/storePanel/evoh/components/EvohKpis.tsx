// Utils
import { amountsLine, money, percent } from "../utils/format";

// Interfaces
import type { EvohTotals } from "../interfaces";

// Components
import EvohKpi from "./EvohKpi";

interface EvohKpisProps {
  /** Null while they are on their way. */
  totals: EvohTotals | null;
}

/** The KPI band: what the items in the grid come to. */
const EvohKpis = ({ totals: t }: EvohKpisProps) => (
  <div
    data-help="evoh-kpis"
    className="flex-shrink-0 grid grid-cols-[minmax(0,1.25fr)_repeat(4,minmax(0,1fr))_minmax(0,1.25fr)] divide-x divide-line_hair border-y border-line_hair bg-fill_soft"
  >
    <EvohKpi
      hero
      label="Est. value on hand"
      value={t && money(t.value)}
      sub={t && `${money(t.priceValue)} at average sold price`}
    />
    <EvohKpi
      label="Received"
      value={t && money(t.received)}
      sub={t && amountsLine(t.receivedAmounts)}
    />
    <EvohKpi label="Sold" value={t && money(t.sold)} sub={t && amountsLine(t.soldAmounts)} />
    <EvohKpi
      label="Negative on hand"
      value={t && money(t.negative)}
      sub="not in the value on hand"
      negative={!!t && t.negative < 0}
    />
    <EvohKpi label="Sell-through" value={t && percent(t.sellThru, 1)} sub="sold ÷ received" />
    <EvohKpi
      label="Flagged items"
      value={t && (t.negativeItems + t.noReceiverItems).toLocaleString("en-US")}
      sub={
        t &&
        `${t.negativeItems.toLocaleString("en-US")} negative | ${t.noReceiverItems.toLocaleString("en-US")} no receiver`
      }
    />
  </div>
);

export default EvohKpis;
