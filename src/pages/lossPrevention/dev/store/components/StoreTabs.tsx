// Hooks
import { useAppDispatch } from "../../../../../hooks";
import { useLossPreventionCtx } from "../../hooks";

// Redux
import { setStoreTab } from "../../../../../features/dev/devLossPreventionSlice";

// Utils
import { COMPARE_TABS, TAB_LABEL, TAB_ORDER } from "../utils";

interface StoreTabsProps {
  /** A search of more than one store: only then is Compare offered. */
  hasGroup: boolean;
}

/**
 * The store panel's tabs: Summary, Types, Compare (a group search only), Cashiers, Lanes, Hours and Transactions;
 * while a counterpart is chosen, only the tabs that compare (Types, Compare, Hours), so a tab shown is a tab that compares.
 */
const StoreTabs = ({ hasGroup }: StoreTabsProps) => {
  const dispatch = useAppDispatch();
  const { storeTab, counterpart } = useLossPreventionCtx();
  const shown = TAB_ORDER.filter((t) => (counterpart ? COMPARE_TABS.includes(t) : hasGroup || t !== "compare"));
  return (
    <div className="flex items-center border-b border-line_hair px-3 flex-shrink-0">
      {shown.map((t) => (
        <button
          key={t}
          onClick={() => dispatch(setStoreTab(t))}
          className={`px-3 py-1.5 text-[12px] font-medium border-b-2 transition-colors ${
            storeTab === t ? "border-brand_navy text-content" : "border-transparent text-content"
          }`}
        >
          {TAB_LABEL[t]}
        </button>
      ))}
    </div>
  );
};

export default StoreTabs;
