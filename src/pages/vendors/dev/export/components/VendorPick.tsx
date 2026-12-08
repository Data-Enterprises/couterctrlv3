// Interfaces
import type { VendorRow } from "../../utils";

// Components
import MultiSelectFilter from "../../../../../components-dev/filters/MultiSelectFilter";

interface VendorPickProps {
  rows: VendorRow[];
  value: string[];
  onChange: (v: string[]) => void;
}

/** Which vendors the two store-wide datasets cover; empty means all. */
const VendorPick = ({ rows, value, onChange }: VendorPickProps) => (
  <div className="flex items-center gap-2">
    <span className="text-[12px] font-semibold text-brand_slate">Vendors</span>
    <MultiSelectFilter
      options={rows.map((v) => ({
        label: v.vendorName,
        value: v.vendorId,
      }))}
      values={value}
      onChange={onChange}
      placeholder="All vendors"
      noun="vendors"
      className="w-[220px]"
    />
    <span className="text-[12px] text-brand_slate">Applies to both</span>
  </div>
);

export default VendorPick;
