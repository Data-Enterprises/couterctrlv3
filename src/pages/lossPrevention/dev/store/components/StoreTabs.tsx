// Hooks
import { useAppDispatch } from "../../../../../hooks";
import { useLossPreventionCtx } from "../../hooks";

// Redux
import { setStoreTab } from "../../../../../features/dev/devLossPreventionSlice";

// Utils
import { TAB_LABEL, TAB_ORDER } from "../utils";

/** The store panel's tabs: Summary, Cashiers, Lanes, Hours and Transactions. */
const StoreTabs = () => {
  const dispatch = useAppDispatch();
  const { storeTab } = useLossPreventionCtx();
  return (
    <div className="flex items-center border-b border-line_hair px-3 flex-shrink-0">
      {TAB_ORDER.map((t) => (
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
