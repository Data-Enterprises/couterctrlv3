// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { NEUTRAL_BAR } from "../../utils";
import { amount } from "../../utils/format";
import { shareOf, vendorMoves } from "../../utils/vendors";
import { VENDOR_COLS, vendorMargin } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { LoadState, VendorSums, VendorTotals } from "../../interfaces";

// Components
import ListBadge from "../../../../../components-dev/compare/ListBadge";
import ValueOver from "../../components/ValueOver";

interface VendorRowProps {
  vendor: VendorTotals & Pick<VendorSums, "name" | "lists">;
  /** Every vendor together, and the biggest row's sales: a full bar. */
  total: VendorTotals;
  top: number;
  /** Whether the prior weeks are in, for the changes. */
  prior: LoadState;
  /** The one list the table is about, which colours every bar. */
  side?: Side;
  /** Opens a row that stands for several vendors. */
  onOpen?: () => void;
}

/** One vendor: its sales in the colour of the list it supplies, its share, and its margin where there is a cost, each over its change. Badges mark one that supplies both. */
const VendorRow = ({
  vendor,
  total,
  top,
  prior,
  side,
  onOpen,
}: VendorRowProps) => {
  const margin = vendorMargin(vendor);
  const moves = vendorMoves(vendor, total, prior);
  const list = side ?? vendor.lists[0];
  return (
    <div
      className={`${VENDOR_COLS} h-11 border-b border-line_hair text-[13px] tabular-nums`}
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
          className={`block h-full rounded-r cc-bar-x ${list ? SIDE_FILL[list] : NEUTRAL_BAR}`}
          style={{
            width: `${Math.min(100, Math.max(0, (vendor.sales / top) * 100))}%`,
          }}
        />
      </span>
      <ValueOver change={moves.sales}>
        {amount(vendor.sales, "sales")}
      </ValueOver>
      <ValueOver change={moves.share}>
        {shareOf(vendor.sales, total.sales)}
      </ValueOver>
      <span title={margin.tip}>
        <ValueOver change={moves.margin}>{margin.text}</ValueOver>
      </span>
    </div>
  );
};

export default VendorRow;
