// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import { clearVendorPicks } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { amount } from "../../utils/format";

// Interfaces
import type { VendorSums } from "../interfaces";

interface CombinedVendorsProps {
  /** The ticked vendors. */
  vendors: VendorSums[];
  /** Every vendor's sales together. */
  sales: number;
}

/** The ticked vendors as one: a brand is often split across several local bottlers. */
const CombinedVendors = ({ vendors, sales }: CombinedVendorsProps) => {
  const { dispatch } = useItemCompsCtx();
  if (vendors.length < 2) return null;
  const sum = vendors.reduce((t, v) => t + v.sales, 0);
  return (
    <div className="flex items-center gap-3 h-10 px-4 border-b cc-row-selected text-[13px] text-content flex-shrink-0">
      <span className="font-semibold">{vendors.length} vendors combined</span>
      <span className="tabular-nums">
        {amount(sum, "sales")} | {((sum / sales) * 100).toFixed(1)}% of sales
      </span>
      <div className="flex-1" />
      <button type="button" onClick={() => dispatch(clearVendorPicks())} className="cc-btn-outline bg-custom-white px-2.5 py-0.5 text-[11px]">
        Clear
      </button>
    </div>
  );
};

export default CombinedVendors;
