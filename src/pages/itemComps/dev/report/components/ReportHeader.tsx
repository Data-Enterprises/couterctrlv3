// Hooks
import { useState } from "react";
import { useItemCompsCtx } from "../../hooks";
import { usePeriods, useSideNames, useStoreLabels, useWeekLoad } from "../../hooks/report";

// Utils
import { rangeLabel, spanOf } from "../../utils/weeks";

// Components
import { ArrowDownTrayIcon } from "@heroicons/react/20/solid";
import ComingSoonHelp from "../../../../../components-dev/ComingSoonHelp";
import PopupTipButton from "../../../../../components-dev/PopupTipButton";
import ReportControls from "../../components/ReportControls";
import CompsExport from "../../export/CompsExport";

interface ReportHeaderProps {
  onOpenSearch: () => void;
}

/** The report's navy header: whose figures these are and the two lists. One store has no list beside it, so the controls sit here. */
const ReportHeader = ({ onOpenSearch }: ReportHeaderProps) => {
  const { searched, store } = useItemCompsCtx();
  const periods = usePeriods();
  const names = useSideNames();
  const labels = useStoreLabels();
  const { state } = useWeekLoad();
  const [exporting, setExporting] = useState<boolean>(false);

  return (
    <div className="bg-brand_navy px-4 py-3 flex-shrink-0">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <p className="text-custom-white text-[14px] font-bold leading-tight truncate">{(store && labels[store]) ?? searched?.name}</p>
        <span className="text-custom-white text-[14px] font-bold truncate">
          {names.A} vs {names.B}
        </span>
        <span className="justify-self-end flex" data-help="export">
          {state.now === "in" && (
            <PopupTipButton label="Export CSV" onClick={() => setExporting(true)}>
              <ArrowDownTrayIcon className="w-4 h-4" />
            </PopupTipButton>
          )}
        </span>
      </div>
      {!searched?.group && (
        <div className="flex items-center gap-2 cc-navy-header-row">
          <ReportControls onOpenSearch={onOpenSearch} />
          <div className="flex-1" />
          <span className="cc-navy-title text-[13px]">{rangeLabel(spanOf(periods.now))}</span>
          <ComingSoonHelp />
        </div>
      )}
      {exporting && <CompsExport onClose={() => setExporting(false)} />}
    </div>
  );
};

export default ReportHeader;
