// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import { clearVendorPicks } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { changeText } from "../../utils";
import { amount } from "../../utils/format";
import { combined, vsPrior } from "../utils";

// Interfaces
import type { VendorSums } from "../interfaces";

interface CombinedVendorsProps {
  /** The ticked vendors. */
  vendors: VendorSums[];
  /** Every vendor's sales together. */
  total: number;
  priorIn: boolean;
}

/** The ticked vendors as one: a brand is often split across several local bottlers. */
const CombinedVendors = ({ vendors, total, priorIn }: CombinedVendorsProps) => {
  const { dispatch } = useItemCompsCtx();
  if (vendors.length < 2) return null;
  const sum = combined(vendors);
  const change = priorIn ? vsPrior(sum.sales, sum.prior) : undefined;
  return (
    <div className="flex items-center gap-3.5 mx-3.5 mb-2 px-3 py-2 rounded-md border cc-row-selected text-[13px] flex-shrink-0">
      <span className="font-bold">{vendors.length} vendors as one</span>
      <span className="tabular-nums">
        {amount(sum.sales, "sales")} | {((sum.sales / total) * 100).toFixed(1)}% of sales
        {change && (
          <>
            {" | "}
            <span className={`font-semibold ${changeText(change.up)}`}>{change.text}</span> vs prior
          </>
        )}
      </span>
      <div className="flex-1" />
      <button type="button" onClick={() => dispatch(clearVendorPicks())} className="cc-btn-outline rounded-md bg-custom-white px-2.5 py-0.5 text-[12px]">
        Clear
      </button>
    </div>
  );
};

export default CombinedVendors;
