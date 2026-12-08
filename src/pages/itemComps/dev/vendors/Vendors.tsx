// Hooks
import { useItemCompsCtx } from "../hooks";
import { useSideNames, useWeekLoad } from "../hooks/report";
import { useVendors } from "../hooks/vendors";

// Redux
import { retryVendorWeeks } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { WEEKS } from "../utils/weeks";
import { vendorFigures } from "./utils";

// Components
import EmptyPrompt from "../../../../components-dev/EmptyPrompt";
import SkeletonRows from "../../../../components-dev/skeleton/SkeletonRows";
import Figures from "../components/Figures";
import WeekChart from "../components/WeekChart";
import BehindLists from "./components/BehindLists";
import VendorSlides from "./components/VendorSlides";

/** Who is behind each list: one list's vendors against the other's on the left, and every vendor by sales on the right. */
const Vendors = () => {
  const { dispatch } = useItemCompsCtx();
  const { vendors, counted, weeks, held, total, failed, prior } = useVendors();
  const names = useSideNames();
  // Which vendors supply a list comes from its item sales.
  const sales = useWeekLoad().state.now;
  const notice = failed
    ? "Some of the vendor weeks didn't load, so there are no vendor totals yet."
    : prior === "failed"
      ? `The prior ${WEEKS} weeks didn't load, so there is no change to show.`
      : null;

  return (
    <div className="cc-scroll flex flex-col text-content" data-help="vendors">
      {notice && (
        <div
          role="status"
          className="m-4 cc-notice border border-severity_watch_text/20 flex items-center gap-3 text-[12px] font-semibold flex-shrink-0"
        >
          <span className="flex-1">{notice}</span>
          <button
            type="button"
            onClick={() => dispatch(retryVendorWeeks())}
            className="underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}
      {sales === "failed" ? (
        <div className="flex-1 min-h-0 p-4">
          <EmptyPrompt
            title="No vendors yet"
            description="Retry the weeks that didn't load"
          />
        </div>
      ) : sales === "in" && held === total ? (
        <div className="flex-1 min-h-[400px] flex flex-col">
          <Figures figures={vendorFigures(vendors, names)} />
          <div className="flex-1 min-h-0 flex gap-4 p-4">
            {/* Scrolls on a short window; the padding leaves room for the cards' shadows. */}
            <div className="w-[320px] -m-2 p-2 flex-shrink-0 flex flex-col gap-4 overflow-y-auto thin-scrollbar">
              <BehindLists vendors={counted} priorIn={prior === "in"} />
              <WeekChart
                sub="vendor sales"
                metric="sales"
                weeks={weeks}
                prior={prior}
              />
            </div>
            <VendorSlides vendors={counted} priorIn={prior === "in"} />
          </div>
        </div>
      ) : (
        !failed && (
          <SkeletonRows
            label="Loading vendors"
            progress={
              sales === "in"
                ? `Loading vendors: ${held} of ${total} weeks in`
                : undefined
            }
            rows={10}
            figures={3}
          />
        )
      )}
    </div>
  );
};

export default Vendors;
