// Hooks
import { useItemCompsCtx } from "../hooks";
import { useCarts, useReceiptLoad } from "../hooks/receipts";

// Redux
import { retryReceipts, setReceiptRun } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { plural } from "../utils/lists";
import { WEEKS } from "../utils/weeks";

/** How many receipts are in, Stop and Load the rest, and any that didn't load. */
const ReceiptProgress = () => {
  const { dispatch, receiptRun } = useItemCompsCtx();
  const load = useReceiptLoad();
  const { sums } = useCarts();
  const stopped = receiptRun === "stopped";
  const text = load.done
    ? plural(load.read, "receipt")
    : [
        stopped ? "Stopped" : load.planned ? "Newest week first" : "Finding the receipts",
        ...(load.planned
          ? [`${load.weeks} of ${WEEKS} weeks in`, `${load.read.toLocaleString("en-US")} of ${plural(load.total, "receipt")}`]
          : []),
      ].join(" | ");

  return (
    <>
      <div
        data-help="receipts"
        className="flex items-center gap-3 h-10 px-4 border-b border-brand_navy/15 bg-fill_soft text-[12px] font-medium text-content flex-shrink-0"
      >
        <span className="flex-shrink-0">{text}</span>
        <span className="flex-1 h-1.5 rounded-full overflow-hidden bg-fill_track">
          <span
            className={`block h-full ${load.done ? "bg-brand_slate" : "bg-brand_navy"}`}
            style={{ width: `${load.total ? (load.read / load.total) * 100 : 0}%` }}
          />
        </span>
        {!load.done && (
          <button
            type="button"
            onClick={() => dispatch(setReceiptRun(stopped ? "on" : "stopped"))}
            className="cc-btn-outline bg-custom-white px-2.5 py-0.5 text-[11px] flex-shrink-0"
          >
            {stopped ? "Load the rest" : "Stop"}
          </button>
        )}
        <span className="flex-shrink-0">{plural(sums.both, "cart")} held both lists</span>
      </div>
      {(load.missing > 0 || load.lostWeek) && (
        <div role="status" className="mx-4 mt-2.5 cc-notice border border-severity_watch_text/20 flex items-center gap-3 text-[12px] font-semibold flex-shrink-0">
          <span className="flex-1">
            {load.lostWeek ? "Some weeks' receipts" : plural(load.missing, "receipt")} didn't load. They are left out of every figure here.
          </span>
          <button type="button" onClick={() => dispatch(retryReceipts())} className="underline underline-offset-2">
            Retry
          </button>
        </div>
      )}
    </>
  );
};

export default ReceiptProgress;
