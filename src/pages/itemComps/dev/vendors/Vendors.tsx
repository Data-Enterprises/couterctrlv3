// Hooks
import { useItemCompsCtx } from "../hooks";
import { useStoreLabels } from "../hooks/report";
import { useLoadVendors, useVendors } from "./hooks";

// Redux
import { retryVendorWeeks, setNoWarehouse, toggleVendorPick } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { amount } from "../utils/format";
import { VENDOR_COLS } from "./utils";

// Components
import Checkbox from "../../../../components-dev/Checkbox";
import SkeletonRows from "../../../../components-dev/skeleton/SkeletonRows";
import CombinedVendors from "./components/CombinedVendors";
import VendorRow from "./components/VendorRow";

/** Every vendor at the store or group by sales, with the ones behind each list marked. Tick several to add them together. */
const Vendors = () => {
  const { dispatch, searched, store, noWarehouse, vendorPicks } = useItemCompsCtx();
  useLoadVendors();
  const { vendors, held, total, failed } = useVendors();
  const labels = useStoreLabels();
  const sales = vendors.reduce((t, v) => t + v.sales, 0);
  const ready = held === total;

  return (
    <div className="flex-1 min-h-0 flex flex-col" data-help="vendors">
      <div className="flex items-center gap-3 h-10 px-4 border-b border-brand_navy/15 bg-fill_soft text-[12px] font-medium text-content flex-shrink-0">
        <Checkbox checked={noWarehouse} onChange={(on) => dispatch(setNoWarehouse(on))} label="Leave out the warehouse" />
        <div className="flex-1" />
        {ready && (
          <span>
            {store ? labels[store] : searched?.group ? "Whole group" : searched?.name} | All sales | {amount(sales, "sales")}
          </span>
        )}
      </div>
      {failed ? (
        <div role="status" className="mx-4 mt-2.5 cc-notice border border-severity_watch_text/20 flex items-center gap-3 text-[12px] font-semibold">
          <span className="flex-1">Some of the vendor weeks didn't load, so there are no vendor totals yet.</span>
          <button type="button" onClick={() => dispatch(retryVendorWeeks())} className="underline underline-offset-2">
            Retry
          </button>
        </div>
      ) : !ready ? (
        <SkeletonRows label="Loading vendors" progress={`Loading vendors: ${held} of ${total} weeks in`} rows={10} figures={3} />
      ) : (
        <>
          <CombinedVendors vendors={vendors.filter((v) => vendorPicks.includes(v.key))} sales={sales} />
          <div className={`${VENDOR_COLS} h-[26px] mx-4 mt-2 rounded-md bg-fill_soft cc-caps text-[10px] flex-shrink-0`}>
            <span />
            <span>Vendor</span>
            <span>Lists</span>
            <span className="text-right">Sales</span>
            <span className="text-right">Share of sales</span>
            <span className="text-right">Margin</span>
          </div>
          <div className="cc-scroll px-4 pt-0.5 pb-2">
            {vendors.map((v) => (
              <VendorRow
                key={v.key}
                vendor={v}
                sales={sales}
                picked={vendorPicks.includes(v.key)}
                onToggle={() => dispatch(toggleVendorPick(v.key))}
              />
            ))}
            {!vendors.length && <p className="px-2 py-2 text-[12px] text-content">No vendor sales in these weeks.</p>}
          </div>
        </>
      )}
    </div>
  );
};

export default Vendors;
