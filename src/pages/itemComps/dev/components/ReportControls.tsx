// Hooks
import { useItemCompsCtx } from "../hooks";

// Redux
import { setCompMetric } from "../../../../features/dev/devItemCompsSlice";

// Utils
import { METRIC_CHOICES } from "../utils";

// Components
import BackButton from "../../../../components-dev/BackButton";
import NavySegments from "./NavySegments";

interface ReportControlsProps {
  onOpenSearch: () => void;
}

/** Back and Sales | Qty: in the store list's header, or the report's own for one store. */
const ReportControls = ({ onOpenSearch }: ReportControlsProps) => {
  const { dispatch, metric } = useItemCompsCtx();
  return (
    <>
      <BackButton onClick={onOpenSearch} helpAnchor="search" />
      <div className="w-px h-4 bg-custom-white/15 flex-shrink-0" />
      <NavySegments
        label="Figures"
        helpAnchor="metric"
        options={METRIC_CHOICES}
        value={metric}
        onPick={(m) => dispatch(setCompMetric(m))}
      />
    </>
  );
};

export default ReportControls;
