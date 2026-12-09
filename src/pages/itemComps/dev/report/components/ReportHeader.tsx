// Hooks
import { useState } from "react";
import { useItemCompsCtx } from "../../hooks";
import { usePeriods, usePlace, useWeekLoad } from "../../hooks/report";

// Redux
import { setCompView } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { rangeLabel, spanOf, WEEKS } from "../../utils/weeks";

// Components
import { ArrowDownTrayIcon, PencilIcon } from "@heroicons/react/20/solid";
import PageInfoButton from "../../../../../components-dev/PageInfoButton";
import PopupTipButton from "../../../../../components-dev/PopupTipButton";
import ReportControls from "../../components/ReportControls";
import CompsExport from "../../export/CompsExport";
import ListPill from "./ListPill";

interface ReportHeaderProps {
  onOpenSearch: () => void;
}

/**
 * The report's navy header: the two lists with Edit lists beside them, both sets of weeks and the export. One
 * store has no store list beside it, so its name and the controls get a row here.
 */
const ReportHeader = ({ onOpenSearch }: ReportHeaderProps) => {
  const { dispatch, searched } = useItemCompsCtx();
  const periods = usePeriods();
  const place = usePlace();
  const { state } = useWeekLoad();
  const [exporting, setExporting] = useState<boolean>(false);

  return (
    <div className="px-4 py-2.5 bg-brand_navy flex-shrink-0">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
        <div className="flex items-center gap-2 min-w-0" data-help="list-bar">
          <ListPill side="A" />
          <span className="text-[12px] text-custom-white">vs</span>
          <ListPill side="B" />
          <button
            type="button"
            onClick={() => dispatch(setCompView("lists"))}
            className="flex flex-shrink-0 items-center gap-1.5 h-[26px] px-2.5 rounded-md border border-custom-white/25 hover:bg-custom-white/10 text-[12px] font-medium text-custom-white whitespace-nowrap transition-colors"
          >
            <PencilIcon className="w-3.5 h-3.5" />
            Edit lists
          </button>
        </div>
        <span className="cc-navy-title text-[13px] whitespace-nowrap">
          Last {WEEKS} weeks {rangeLabel(spanOf(periods.now))} | Prior{" "}
          {rangeLabel(spanOf(periods.prior))}
        </span>
        <div
          className="justify-self-end flex items-center gap-2"
          data-help="export"
        >
          {state.now === "in" && (
            <PopupTipButton
              label="Export CSV"
              onClick={() => setExporting(true)}
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
            </PopupTipButton>
          )}
        </div>
      </div>
      {searched && !searched.group && (
        <div className="flex items-center gap-2 mt-2.5 cc-navy-header-row">
          <ReportControls onOpenSearch={onOpenSearch} />
          <span className="flex-1 truncate cc-navy-title text-[13px]">
            {place}
          </span>
          <PageInfoButton page="item-comps" />
        </div>
      )}
      {exporting && <CompsExport onClose={() => setExporting(false)} />}
    </div>
  );
};

export default ReportHeader;
