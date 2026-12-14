// Hooks
import { useState } from "react";

// Utils
import { TABLE_HEAD } from "../../utils";
import { combined } from "../../utils/vendors";
import { VENDOR_COLS, vendorRows } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { LoadState, VendorSums, VendorTotals } from "../../interfaces";

// Components
import StoppedHead from "../../components/StoppedHead";
import VendorRow from "./VendorRow";

interface VendorTableProps {
  vendors: VendorSums[];
  /** Every vendor together, which the shares are of. */
  total: VendorTotals;
  prior: LoadState;
  /** The list these vendors supply, when they are only one's. */
  side?: Side;
}

/** Vendors by sales, the small ones in one row until it is opened, then the ones that stopped. It scrolls under its own headings. */
const VendorTable = ({ vendors, total, prior, side }: VendorTableProps) => {
  const [every, setEvery] = useState<boolean>(false);
  const { shown, rest, unnamed, stopped, stoppedRest } = vendorRows(
    vendors,
    every,
    prior,
  );
  const others = (list: VendorSums[]) => ({
    ...combined(list),
    name: `${list.length} other vendors`,
    lists: [],
  });
  const row = {
    total,
    top: Math.max(1, ...shown.map((v) => v.sales)),
    prior,
    side,
  };

  return (
    <div className="cc-scroll">
      <div className={`${VENDOR_COLS} sticky top-0 z-10 h-7 ${TABLE_HEAD}`}>
        <span>Vendor</span>
        <span className="col-span-2">Sales</span>
        <span className="text-right">Share</span>
        <span className="text-right">Margin</span>
      </div>
      {shown.map((v) => (
        <VendorRow key={v.key} vendor={v} {...row} />
      ))}
      {rest.length > 0 && (
        <VendorRow
          vendor={others(rest)}
          {...row}
          onOpen={() => setEvery(true)}
        />
      )}
      {unnamed && <VendorRow vendor={unnamed} {...row} />}
      {stopped.length + stoppedRest.length > 0 && (
        <>
          <StoppedHead
            count={stopped.length + stoppedRest.length}
            did="Sold"
          />
          {stopped.map((v) => (
            <VendorRow key={v.key} vendor={v} {...row} />
          ))}
          {stoppedRest.length > 0 && (
            <VendorRow
              vendor={others(stoppedRest)}
              {...row}
              onOpen={() => setEvery(true)}
            />
          )}
        </>
      )}
      {!shown.length && !unnamed && (
        <p className="px-2 py-2.5 text-[12px]">
          No vendor sales in these weeks.
        </p>
      )}
    </div>
  );
};

export default VendorTable;
