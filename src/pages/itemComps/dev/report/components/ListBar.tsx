// Hooks
import { useItemCompsCtx } from "../../hooks";
import { usePeriods } from "../../hooks/report";

// Redux
import { setCompView } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { rangeLabel, spanOf, WEEKS } from "../../utils/weeks";

// Components
import ListPill from "./ListPill";

/** The two lists being compared, the weeks, and the way back to edit the lists. */
const ListBar = () => {
  const { dispatch } = useItemCompsCtx();
  const periods = usePeriods();
  return (
    <div data-help="list-bar" className="flex items-center gap-2.5 h-12 px-4 border-b border-line_field flex-shrink-0 text-[12px] text-content">
      <ListPill side="A" />
      <span>vs</span>
      <ListPill side="B" />
      <div className="flex-1" />
      <span className="whitespace-nowrap">
        Last {WEEKS} weeks | {rangeLabel(spanOf(periods.now))}
      </span>
      <button type="button" onClick={() => dispatch(setCompView("lists"))} className="cc-btn-outline rounded-md px-3 py-1 flex-shrink-0">
        Edit lists
      </button>
    </div>
  );
};

export default ListBar;
