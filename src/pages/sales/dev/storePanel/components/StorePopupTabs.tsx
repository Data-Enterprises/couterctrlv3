// Hooks
import { useAppDispatch } from "../../../../../hooks";
import { useSalesCtx } from "../../hooks";

// Redux
import { setLedgerTab } from "../../../../../features/dev/devSalesLedgerSlice";

// Utils
import { COMPARE_TABS, LABELS } from "../utils";

// Interfaces
import type { PopupTab } from "../interfaces";

interface StorePopupTabsProps {
  /** A search of more than one store: only then is Compare offered. */
  hasGroup: boolean;
}

/**
 * The store panel's tab bar. Sub depts leads: it answers the question the page
 * was opened with. Compare sits beside it as the place that chooses a
 * counterpart, and shows only when there are other stores to compare with.
 * While a counterpart is chosen only the tabs that compare are shown, so a tab
 * shown is a tab that compares; Summary and EVOH come back with Back.
 */
const StorePopupTabs = ({ hasGroup }: StorePopupTabsProps) => {
  const dispatch = useAppDispatch();
  const { tab, counterpart } = useSalesCtx();
  const tabs: PopupTab[] = counterpart
    ? COMPARE_TABS
    : hasGroup
      ? ["dailyrecap", "subdept", "comparison", "hourly", "topitems", "evoh"]
      : ["dailyrecap", "subdept", "hourly", "topitems", "evoh"];

  return (
    <div
      data-help="store-tabs"
      className="flex items-center border-b border-line_hair px-3 flex-shrink-0"
    >
      {tabs.map((t) => (
        <button
          key={t}
          onClick={() => dispatch(setLedgerTab(t))}
          className={`px-3 py-1.5 text-[12px] font-medium border-b-2 transition-colors ${
            tab === t
              ? "border-brand_navy text-content"
              : "border-transparent text-content"
          }`}
        >
          {LABELS[t]}
        </button>
      ))}
    </div>
  );
};

export default StorePopupTabs;
