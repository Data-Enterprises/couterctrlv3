// Hooks
import { useItemCompsCtx } from "../hooks";
import { useSideNames } from "../hooks/report";
import { useLoadVendors, useVendors } from "./hooks";

// Redux
import { retryVendorWeeks } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { CARD } from "../utils";
import { WEEKS } from "../utils/weeks";
import { vendorFigures } from "./utils";

// Components
import SkeletonRows from "../../../../components-dev/skeleton/SkeletonRows";
import Figures from "../components/Figures";
import VendorTable from "./components/VendorTable";

/** Every vendor at the store or group by sales, with the ones behind each list marked. */
const Vendors = () => {
  const { dispatch } = useItemCompsCtx();
  useLoadVendors();
  const { vendors, held, total, failed, prior } = useVendors();
  const names = useSideNames();
  const notice = failed
    ? "Some of the vendor weeks didn't load, so there are no vendor totals yet."
    : prior === "failed"
      ? `The prior ${WEEKS} weeks didn't load, so there is no change to show.`
      : null;

  return (
    <div className="cc-scroll flex flex-col gap-4 p-4 text-content" data-help="vendors">
      {notice && (
        <div role="status" className="cc-notice border border-severity_watch_text/20 flex items-center gap-3 text-[12px] font-semibold flex-shrink-0">
          <span className="flex-1">{notice}</span>
          <button type="button" onClick={() => dispatch(retryVendorWeeks())} className="underline underline-offset-2">
            Retry
          </button>
        </div>
      )}
      {held === total ? (
        <>
          <Figures className={CARD} figures={vendorFigures(vendors, names, prior === "in")} />
          <VendorTable vendors={vendors} priorIn={prior === "in"} />
        </>
      ) : (
        !failed && <SkeletonRows label="Loading vendors" progress={`Loading vendors: ${held} of ${total} weeks in`} rows={10} figures={3} />
      )}
    </div>
  );
};

export default Vendors;
