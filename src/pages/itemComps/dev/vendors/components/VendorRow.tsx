// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { changeText, NEUTRAL_BAR } from "../../utils";
import { amount } from "../../utils/format";
import { VENDOR_COLS, vendorMargin, vsPrior } from "../utils";

// Interfaces
import type { VendorSums } from "../interfaces";

// Components
import Checkbox from "../../../../../components-dev/Checkbox";
import ListBadge from "../../../../../components-dev/compare/ListBadge";

interface VendorRowProps {
  vendor: Pick<VendorSums, "name" | "sales" | "cogs" | "prior" | "lists">;
  /** Every vendor's sales together, and the biggest row's: a full bar. */
  total: number;
  top: number;
  /** False until the weeks before are in. */
  priorIn: boolean;
  picked?: boolean;
  /** Ticks it. A row that stands for several vendors, or none, has no box. */
  onToggle?: () => void;
  /** Opens a row that stands for several vendors. */
  onOpen?: () => void;
}

/** One vendor: the lists it supplies, its sales, share and change, and its margin where that can be trusted. */
const VendorRow = ({ vendor, total, top, priorIn, picked = false, onToggle, onOpen }: VendorRowProps) => {
  const margin = vendorMargin(vendor);
  const change = priorIn ? vsPrior(vendor.sales, vendor.prior) : undefined;
  return (
    <div
      className={`${VENDOR_COLS} pl-1.5 h-9 border-l-2 border-b border-b-line_hair text-[13px] tabular-nums ${
        picked ? "cc-row-selected" : "border-transparent hover:bg-fill_soft"
      }`}
    >
      {onToggle ? <Checkbox checked={picked} onChange={onToggle} ariaLabel={vendor.name} /> : <span />}
      {onOpen ? (
        <button type="button" onClick={onOpen} className="truncate text-left font-medium underline underline-offset-2">
          {vendor.name}
        </button>
      ) : (
        <span className={`truncate ${onToggle ? "font-semibold" : "font-medium"}`} title={vendor.name}>
          {vendor.name}
        </span>
      )}
      <span className="flex gap-1">
        {vendor.lists.map((s) => (
          <ListBadge key={s} side={s} />
        ))}
      </span>
      <span className="grid grid-cols-[minmax(0,1fr)_78px] gap-2 items-center">
        <span className="h-2.5">
          <span
            className={`block h-full rounded-r ${vendor.lists.length ? SIDE_FILL[vendor.lists[0]] : NEUTRAL_BAR}`}
            style={{ width: `${Math.min(100, Math.max(0, (vendor.sales / top) * 100))}%` }}
          />
        </span>
        <span className="text-right font-semibold">{amount(vendor.sales, "sales")}</span>
      </span>
      <span className="text-right">{total > 0 ? `${((vendor.sales / total) * 100).toFixed(1)}%` : "—"}</span>
      <span className={`text-right font-semibold ${change ? changeText(change.up) : ""}`}>{change?.text ?? "—"}</span>
      <span className="text-right" title={margin.why ?? "On recorded cost, before vendor funding"}>
        {margin.text}
      </span>
    </div>
  );
};

export default VendorRow;
