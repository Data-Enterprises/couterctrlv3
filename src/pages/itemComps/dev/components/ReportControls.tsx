// Hooks
import { useItemCompsCtx } from "../hooks";

// Redux
import { setCompMetric } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { METRIC_CHOICES } from "../utils";

// Components
import BackButton from "../../../../components-dev/BackButton";
import NavySegments from "./NavySegments";
import WeeksToggle from "./WeeksToggle";

interface ReportControlsProps {
  onOpenSearch: () => void;
}

/** Back, Sales | Qty and 4 wks | 6 wks: in the store list's header, or the report's own for one store. */
const ReportControls = ({ onOpenSearch }: ReportControlsProps) => {
  const { dispatch, metric } = useItemCompsCtx();
  return (
    <>
      <BackButton onClick={onOpenSearch} helpAnchor="search" />
      <div className="w-px h-4 bg-custom-white/15 flex-shrink-0" />
      <NavySegments label="Figures" help="metric" options={METRIC_CHOICES} value={metric} onPick={(m) => dispatch(setCompMetric(m))} />
      <WeeksToggle />
    </>
  );
};

export default ReportControls;
