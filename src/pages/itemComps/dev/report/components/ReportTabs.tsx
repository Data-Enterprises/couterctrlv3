// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import { setCompTab } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { TABS } from "../utils";

/** The report's tab bar. */
const ReportTabs = () => {
  const { dispatch, tab } = useItemCompsCtx();
  return (
    <div data-help="tabs" className="flex items-center border-b border-line_hair px-3 flex-shrink-0">
      {TABS.map((t) => (
        <button
          key={t.key}
          type="button"
          aria-current={tab === t.key}
          onClick={() => dispatch(setCompTab(t.key))}
          className={`px-3 py-1.5 text-[12px] font-medium border-b-2 text-content transition-colors ${
            tab === t.key ? "border-brand_navy" : "border-transparent"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
};

export default ReportTabs;
