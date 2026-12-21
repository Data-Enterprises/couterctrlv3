// Utils
import { columnHeights } from "../../utils";
import { amount, GAP } from "../../utils/format";
import { itemFacts } from "../utils";

// Interfaces
import type { EvohRow } from "../../interfaces";

// Components
import RailLine from "../../components/RailLine";
import RailSection from "../../components/RailSection";
import MovementColumn from "./MovementColumn";

interface ReceivedVsSoldProps {
  row: EvohRow;
}

/** What came in against what sold, as two columns on one scale, beside the
 *  item's figures. */
const ReceivedVsSold = ({ row: r }: ReceivedVsSoldProps) => {
  const heights = columnHeights(r);
  const past = r.flag === "neg" || r.flag === "none";
  return (
    <RailSection title="Received vs sold" aside="14 days">
      <div className="flex gap-4 pt-2">
        <div className="flex-shrink-0 w-[158px] flex gap-2">
          <MovementColumn
            label="Received"
            value={amount(r.received, r.weighed && r.received !== 0)}
            height={heights.received}
          />
          <MovementColumn
            label="Sold"
            value={amount(r.sold, r.weighed)}
            height={heights.sold}
            over={past ? { height: heights.gap, bar: GAP[r.flag].bar } : undefined}
          />
        </div>
        <div className="flex-1 min-w-0">
          {itemFacts(r).map((f) => (
            <RailLine key={f.label} line={f} />
          ))}
        </div>
      </div>
    </RailSection>
  );
};

export default ReceivedVsSold;
