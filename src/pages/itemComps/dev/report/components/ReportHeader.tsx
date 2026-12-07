// Hooks
import { useState } from "react";
import { useItemCompsCtx } from "../../hooks";
import { useSideNames, useStoreLabels, useWeekLoad } from "../../hooks/report";

// Utils
import { plural } from "../../utils/lists";

// Components
import { ArrowDownTrayIcon } from "@heroicons/react/20/solid";
import ComingSoonHelp from "../../../../../components-dev/ComingSoonHelp";
import PopupTipButton from "../../../../../components-dev/PopupTipButton";
import ReportControls from "../../components/ReportControls";
import CompsExport from "../../export/CompsExport";

interface ReportHeaderProps {
  onOpenSearch: () => void;
}

/** The report's navy header: whose figures these are, the two lists and the export. One store has no list beside it, so the controls sit here. */
const ReportHeader = ({ onOpenSearch }: ReportHeaderProps) => {
  const { searched, store, storeCount } = useItemCompsCtx();
  const names = useSideNames();
  const labels = useStoreLabels();
  const { state } = useWeekLoad();
  const [exporting, setExporting] = useState<boolean>(false);
  // A group is named by whoever made it, so the store count says what the name is.
  const group = `${searched?.name}${storeCount ? ` | ${plural(storeCount, "store")}` : ""}`;

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 h-12 px-4 bg-brand_navy flex-shrink-0">
      <div className="flex items-center gap-2 min-w-0">
        {!searched?.group && <ReportControls onOpenSearch={onOpenSearch} />}
        <p className="text-custom-white text-[14px] font-bold leading-tight truncate">
          {(store && labels[store]) ?? (searched?.group ? group : searched?.name)}
        </p>
      </div>
      <span className="cc-navy-title text-[14px] truncate">
        {names.A} vs {names.B}
      </span>
      <span className="justify-self-end flex items-center gap-2" data-help="export">
        {!searched?.group && <ComingSoonHelp />}
        {state.now === "in" && (
          <PopupTipButton label="Export CSV" onClick={() => setExporting(true)}>
            <ArrowDownTrayIcon className="w-4 h-4" />
          </PopupTipButton>
        )}
      </span>
      {exporting && <CompsExport onClose={() => setExporting(false)} />}
    </div>
  );
};

export default ReportHeader;
