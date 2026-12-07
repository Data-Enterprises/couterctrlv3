// Hooks
import { useItemCompsCtx } from "../../hooks";
import { usePeriods, useSideNames, useStoreLabels } from "../../hooks/report";

// Utils
import { rangeLabel, spanOf } from "../../utils/weeks";

// Components
import ReportControls from "../../components/ReportControls";

interface ReportHeaderProps {
  onOpenSearch: () => void;
}

/** The report's navy header: whose figures these are and the two lists. One store has no list beside it, so the controls sit here. */
const ReportHeader = ({ onOpenSearch }: ReportHeaderProps) => {
  const { searched, store } = useItemCompsCtx();
  const periods = usePeriods();
  const names = useSideNames();
  const labels = useStoreLabels();

  return (
    <div className="bg-brand_navy px-4 py-3 flex-shrink-0">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <p className="text-custom-white text-[14px] font-bold leading-tight truncate">{(store && labels[store]) ?? searched?.name}</p>
        <span className="text-custom-white text-[14px] font-bold truncate">
          {names.A} vs {names.B}
        </span>
        <span />
      </div>
      {!searched?.group && (
        <div className="flex items-center gap-2 cc-navy-header-row">
          <ReportControls onOpenSearch={onOpenSearch} />
          <div className="flex-1" />
          <span className="cc-navy-title text-[13px]">{rangeLabel(spanOf(periods.now))}</span>
        </div>
      )}
    </div>
  );
};

export default ReportHeader;
