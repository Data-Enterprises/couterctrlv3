// Utils
import { amount } from "../../utils/format";
import { VENDOR_COLS, vendorMargin } from "../utils";

// Interfaces
import type { VendorSums } from "../interfaces";

// Components
import Checkbox from "../../../../../components-dev/Checkbox";
import ListBadge from "../../../../../components-dev/compare/ListBadge";

interface VendorRowProps {
  vendor: VendorSums;
  /** Every vendor's sales together. */
  sales: number;
  picked: boolean;
  onToggle: () => void;
}

/** One vendor: the lists it supplies, its sales, its share of everything sold, and its margin where that can be trusted. */
const VendorRow = ({ vendor, sales, picked, onToggle }: VendorRowProps) => {
  const share = sales > 0 ? (vendor.sales / sales) * 100 : 0;
  const margin = vendorMargin(vendor);
  return (
    <div className={`${VENDOR_COLS} h-[34px] rounded-md text-[13px] text-content tabular-nums ${picked ? "bg-row_selected" : "even:bg-row_stripe hover:bg-fill_soft"}`}>
      <Checkbox checked={picked} onChange={onToggle} ariaLabel={vendor.name} />
      <span className="truncate font-medium" title={vendor.name}>
        {vendor.name}
      </span>
      <span className="flex gap-1">
        {vendor.lists.map((s) => (
          <ListBadge key={s} side={s} />
        ))}
      </span>
      <span className="text-right font-semibold">{amount(vendor.sales, "sales")}</span>
      <span className="flex items-center gap-2">
        <span className="flex-1 h-2 rounded-full overflow-hidden bg-fill_track">
          <span className="block h-full bg-brand_slate" style={{ width: `${Math.max(0, share)}%` }} />
        </span>
        <span className="w-[46px] text-right">{share.toFixed(1)}%</span>
      </span>
      <span className="text-right" title={margin.why}>
        {margin.text}
      </span>
    </div>
  );
};

export default VendorRow;
