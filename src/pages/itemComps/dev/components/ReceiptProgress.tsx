// Hooks
import { useItemCompsCtx } from "../hooks";
import { useReceiptLoad } from "../hooks/receipts";

// Redux
import {
  retryReceipts,
  setReceiptRun,
} from "../../../../features/dev/devItemCompsSlice";

// Utils
import { plural } from "../utils/lists";
import { WEEKS } from "../utils/weeks";

// Components
import ReceiptBar from "./ReceiptBar";

/** How many receipts are in, with Stop and Load the rest, until they all are. Any that didn't load are said for as long as they are missing. */
const ReceiptProgress = () => {
  const { dispatch, receiptRun } = useItemCompsCtx();
  const load = useReceiptLoad();
  const stopped = receiptRun === "stopped";
  const text = [
    stopped
      ? "Stopped"
      : load.planned
        ? "Newest week first"
        : "Finding the receipts",
    ...(load.planned
      ? [
          `${load.weeks} of ${WEEKS} weeks in`,
          `${load.read.toLocaleString("en-US")} of ${plural(load.total, "receipt")}`,
        ]
      : []),
  ].join(" | ");

  return (
    <>
      {!load.done && (
        <div
          data-help="receipts"
          className="flex items-center gap-3 px-4 py-2 border-b border-line_hair text-[12px] text-content flex-shrink-0"
        >
          <span className="font-semibold whitespace-nowrap">{text}</span>
          <ReceiptBar read={load.read} total={load.total} />
          <button
            type="button"
            onClick={() => dispatch(setReceiptRun(stopped ? "on" : "stopped"))}
            className="cc-btn-outline rounded-md px-2.5 py-0.5 flex-shrink-0"
          >
            {stopped ? "Load the rest" : "Stop"}
          </button>
        </div>
      )}
      {(load.missing > 0 || load.lostWeek) && (
        <div
          role="status"
          className="m-4 cc-notice border border-severity_watch_text/20 flex items-center gap-3 text-[12px] font-semibold flex-shrink-0"
        >
          <span className="flex-1">
            {load.lostWeek
              ? "Some weeks' receipts"
              : plural(load.missing, "receipt")}{" "}
            didn't load. They are left out of every figure here.
          </span>
          <button
            type="button"
            onClick={() => dispatch(retryReceipts())}
            className="underline underline-offset-2"
          >
            Retry
          </button>
        </div>
      )}
    </>
  );
};

export default ReceiptProgress;
