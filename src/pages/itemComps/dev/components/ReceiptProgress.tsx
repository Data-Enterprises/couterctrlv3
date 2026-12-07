// Hooks
import { useItemCompsCtx } from "../hooks";
import { useReceiptLoad } from "../hooks/receipts";

// Redux
import { retryReceipts, setReceiptRun } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { plural } from "../utils/lists";
import { WEEKS } from "../utils/weeks";

/** How many receipts are in, Stop and Load the rest, and any that didn't load. */
const ReceiptProgress = () => {
  const { dispatch, receiptRun } = useItemCompsCtx();
  const load = useReceiptLoad();
  const stopped = receiptRun === "stopped";
  const text = load.done
    ? `${plural(load.read, "receipt")} read`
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
        className="flex items-center gap-3 min-h-6 text-[12px] text-content flex-shrink-0"
      >
        <span className="font-semibold whitespace-nowrap">{text}</span>
        <span className="flex-1 max-w-[220px] h-1 rounded-full overflow-hidden bg-fill_track">
          <span
            className={`block h-full ${load.done ? "bg-row_selected_border" : "bg-brand_navy"}`}
            style={{ width: `${load.total ? (load.read / load.total) * 100 : 0}%` }}
          />
        </span>
        {!load.done && (
          <button
            type="button"
            onClick={() => dispatch(setReceiptRun(stopped ? "on" : "stopped"))}
            className="cc-btn-outline rounded-md px-2.5 py-0.5 flex-shrink-0"
          >
            {stopped ? "Load the rest" : "Stop"}
          </button>
        )}
        <span className="truncate">Last {WEEKS} weeks | a cart with deal and regular items counts as a deal cart</span>
      </div>
      {(load.missing > 0 || load.lostWeek) && (
        <div role="status" className="cc-notice border border-severity_watch_text/20 flex items-center gap-3 text-[12px] font-semibold flex-shrink-0">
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
