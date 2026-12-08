// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { changeText, NEUTRAL_BAR } from "../../utils";
import { amount } from "../../utils/format";
import { shareOf, vsPrior } from "../../utils/vendors";
import { VENDOR_COLS, vendorMargin } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { VendorSums } from "../../interfaces";

// Components
import ListBadge from "../../../../../components-dev/compare/ListBadge";

interface VendorRowProps {
  vendor: Pick<
    VendorSums,
    "name" | "sales" | "costed" | "cogs" | "prior" | "lists"
  >;
  /** Every vendor's sales together, and the biggest row's: a full bar. */
  total: number;
  top: number;
  /** False until the weeks before are in. */
  priorIn: boolean;
  /** The one list the table is about, which colours every bar. */
  side?: Side;
  /** Opens a row that stands for several vendors. */
  onOpen?: () => void;
}

/** One vendor: its sales in the colour of the list it supplies, its share and change, and its margin where there is a cost. Badges mark one that supplies both. */
const VendorRow = ({
  vendor,
  total,
  top,
  priorIn,
  side,
  onOpen,
}: VendorRowProps) => {
  const margin = vendorMargin(vendor);
  const change = priorIn ? vsPrior(vendor.sales, vendor.prior) : undefined;
  const list = side ?? vendor.lists[0];
  return (
    <div
      className={`${VENDOR_COLS} h-9 border-b border-line_hair text-[13px] tabular-nums`}
    >
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          className="truncate text-left font-medium underline underline-offset-2"
        >
          {vendor.name}
        </button>
      ) : (
        <span className="flex items-center gap-1.5 min-w-0">
          <span className="truncate font-semibold" title={vendor.name}>
            {vendor.name}
          </span>
          {!side &&
            vendor.lists.length > 1 &&
            vendor.lists.map((s) => <ListBadge key={s} side={s} />)}
        </span>
      )}
      <span className="h-2.5">
        <span
          className={`block h-full rounded-r ${list ? SIDE_FILL[list] : NEUTRAL_BAR}`}
          style={{
            width: `${Math.min(100, Math.max(0, (vendor.sales / top) * 100))}%`,
          }}
        />
      </span>
      <span className="text-right font-semibold">
        {amount(vendor.sales, "sales")}
      </span>
      <span className="text-right">{shareOf(vendor.sales, total)}</span>
      <span
        className={`text-right font-semibold ${change ? changeText(change.up) : ""}`}
      >
        {change?.text ?? "—"}
      </span>
      <span className="text-right" title={margin.tip}>
        {margin.text}
      </span>
    </div>
  );
};

export default VendorRow;
