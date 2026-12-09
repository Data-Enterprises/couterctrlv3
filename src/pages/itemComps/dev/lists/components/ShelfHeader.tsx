// Hooks
import { useItemCompsCtx } from "../../hooks";

// Redux
import {
  addCompList,
  startOverCompLists,
} from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { compPeriods, rangeLabel, spanOf } from "../../utils/weeks";

// Components
import { ArrowPathIcon } from "@heroicons/react/16/solid";
import BackButton from "../../../../../components-dev/BackButton";
import PageInfoButton from "../../../../../components-dev/PageInfoButton";

interface ShelfHeaderProps {
  onOpenSearch: () => void;
}

/** The shelf's navy header: how many lists, the store or group and weeks they search, + Add list and Start over. */
const ShelfHeader = ({ onOpenSearch }: ShelfHeaderProps) => {
  const { dispatch, searched, lists } = useItemCompsCtx();
  return (
    <div className="cc-navy-panel-header">
      <div className="flex items-center gap-2 min-h-[26px]">
        <span className="cc-navy-title text-[13px] flex-shrink-0">
          Your lists
        </span>
        <span className="px-2 py-0.5 rounded-full bg-custom-white/15 text-[11px] cc-navy-title">
          {lists.length}
        </span>
        <div className="flex-1" />
        {searched && (
          <span className="cc-navy-title text-[13px] truncate">
            {searched.name} |{" "}
            {rangeLabel(spanOf(compPeriods(searched.weekEnding).now))}
          </span>
        )}
      </div>
      <div className="flex items-center gap-2 cc-navy-header-row">
        <BackButton onClick={onOpenSearch} helpAnchor="search" />
        <div className="w-px h-4 bg-custom-white/15 flex-shrink-0" />
        <button
          type="button"
          data-help="new-list"
          onClick={() => dispatch(addCompList())}
          className="h-[22px] px-2 rounded border border-custom-white/20 hover:border-custom-white/40 text-[11px] font-semibold cc-navy-link"
        >
          + Add list
        </button>
        <button
          type="button"
          data-help="start-over"
          onClick={() => dispatch(startOverCompLists())}
          className="flex items-center gap-1 h-[22px] px-2 rounded border border-custom-white/20 hover:border-custom-white/40 text-[11px] font-semibold cc-navy-link"
        >
          <ArrowPathIcon className="w-3 h-3" />
          Start over
        </button>
        <div className="flex-1" />
        <span className="text-[11px] text-custom-white font-medium">
          Session only
        </span>
        <PageInfoButton page="item-comps" />
      </div>
    </div>
  );
};

export default ShelfHeader;
