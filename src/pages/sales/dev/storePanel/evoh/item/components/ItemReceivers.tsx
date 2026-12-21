// Utils
import { amount, money } from "../../utils/format";
import { shortDate } from "../utils";

// Interfaces
import type { MovementReceiver } from "../../../interfaces";
import type { EvohRow } from "../../interfaces";

// Components
import RailSection from "../../components/RailSection";

interface ItemReceiversProps {
  row: EvohRow;
  receivers: MovementReceiver[];
}

/** The receivers the item came in on over the 14 days, newest first: the date,
 *  the vendor, how many and what each cost. */
const ItemReceivers = ({ row: r, receivers }: ItemReceiversProps) => (
  <RailSection title="Receivers" aside={`${amount(r.received, r.weighed)} received`}>
    {receivers.map((v, i) => (
      <div
        key={`${v.date}-${i}`}
        className="grid grid-cols-[46px_minmax(0,1fr)_84px_76px] items-baseline gap-2 py-[5px] border-b border-line_hair text-[13px] tabular-nums"
      >
        <span>{shortDate(v.date)}</span>
        <span className="truncate" title={v.vendor}>
          {v.vendor}
        </span>
        <span className="text-right font-semibold">{amount(v.qty, r.weighed)}</span>
        <span className="text-right">
          {v.cost > 0 ? `${money(v.cost)}${r.weighed ? " lb" : ""}` : "—"}
        </span>
      </div>
    ))}
  </RailSection>
);

export default ItemReceivers;
