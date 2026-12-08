// Hooks
import type { ReactNode } from "react";
import { useItemCompsCtx } from "../hooks";
import { useReceiptLoad, useStartReceipts } from "../hooks/receipts";
import { useWeekLoad } from "../hooks/report";

// Redux
import { setReceiptRun } from "../../../../features/dev/devItemCompsSlice";

// Components
import EmptyPrompt from "../../../../components-dev/EmptyPrompt";
import SkeletonRows from "../../../../components-dev/skeleton/SkeletonRows";
import ReceiptProgress from "./ReceiptProgress";

interface ReceiptGateProps {
  onOpenSearch: () => void;
  children: ReactNode;
}

/** Starts reading receipts when Baskets or Bought with is opened, asking first on a big group, and shows how far it is. */
const ReceiptGate = ({ onOpenSearch, children }: ReceiptGateProps) => {
  const { dispatch, storeCount } = useItemCompsCtx();
  const ask = useStartReceipts();
  const { read, done, missing, lostWeek } = useReceiptLoad();
  const lostSales = useWeekLoad().state.now === "failed";

  // The receipts take their regular prices from the item sales.
  if (lostSales && !read)
    return (
      <div className="flex-1 min-h-0 p-4">
        <EmptyPrompt
          title="No receipts yet"
          description="Retry the weeks that didn't load"
        />
      </div>
    );
  if (ask)
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-[460px] flex flex-col gap-2.5 cc-notice border border-severity_watch_text/20 p-4">
          <span className="text-[14px] font-bold">
            This group has {storeCount} stores
          </span>
          <span className="text-[12.5px]">
            Baskets reads every receipt that held either list, which can take
            several minutes. You can stop it at any time. Bought with uses the
            same receipts.
          </span>
          <span className="flex gap-2">
            <button
              type="button"
              onClick={() => dispatch(setReceiptRun("on"))}
              className="cc-btn-primary text-[12px]"
            >
              Load baskets
            </button>
            <button
              type="button"
              onClick={onOpenSearch}
              className="cc-btn-outline bg-custom-white text-[12px] text-content"
            >
              Search one store instead
            </button>
          </span>
        </div>
      </div>
    );

  return (
    <div className="cc-scroll flex flex-col">
      <ReceiptProgress />
      {read ? (
        children
      ) : done ? (
        <EmptyPrompt
          title="No receipts"
          description={
            missing || lostWeek
              ? "Retry the ones that didn't load"
              : "No receipt held either list in these weeks"
          }
        />
      ) : (
        <SkeletonRows label="Loading receipts" rows={8} figures={4} />
      )}
    </div>
  );
};

export default ReceiptGate;
