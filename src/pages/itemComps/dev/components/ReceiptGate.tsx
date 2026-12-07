// Hooks
import { useEffect, type ReactNode } from "react";
import { useItemCompsCtx } from "../hooks";
import { useReceiptLoad } from "../hooks/receipts";

// Redux
import { setReceiptRun } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { MANY_STORES } from "../utils/receipts";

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
  const { dispatch, searched, storeCount, receiptRun, receiptCodes } = useItemCompsCtx();
  const { read, done } = useReceiptLoad();
  const idle = receiptRun === "idle";
  const ask = idle && !!searched?.group && storeCount > MANY_STORES;
  const starts = idle && (!searched?.group || (storeCount > 0 && storeCount <= MANY_STORES));

  // New lists set the run back to idle just after this has started it, so it starts again for them.
  useEffect(() => {
    if (starts) dispatch(setReceiptRun("on"));
  }, [dispatch, starts, receiptCodes]);

  if (ask)
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-[460px] flex flex-col gap-2.5 cc-notice border border-severity_watch_text/20 p-4">
          <span className="text-[14px] font-bold">This group has {storeCount} stores</span>
          <span className="text-[12.5px]">
            Baskets reads every receipt that held either list, which can take several minutes. You can stop it at any time. Bought with uses the same
            receipts.
          </span>
          <span className="flex gap-2">
            <button type="button" onClick={() => dispatch(setReceiptRun("on"))} className="cc-btn-primary text-[12px]">
              Load baskets
            </button>
            <button type="button" onClick={onOpenSearch} className="cc-btn-outline bg-custom-white text-[12px] text-content">
              Search one store instead
            </button>
          </span>
        </div>
      </div>
    );

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <ReceiptProgress />
      {read ? (
        children
      ) : done ? (
        <div className="flex-1 min-h-0 p-4">
          <EmptyPrompt title="No receipts" description="None of the receipts read held either list" />
        </div>
      ) : (
        <SkeletonRows label="Loading receipts" rows={8} figures={4} />
      )}
    </div>
  );
};

export default ReceiptGate;
