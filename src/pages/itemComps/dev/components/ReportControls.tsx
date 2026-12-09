// Hooks
import { useItemCompsCtx } from "../hooks";

// Redux
import {
  setCompMetric,
  setCompView,
} from "../../../../features/dev/devItemCompsSlice";

// Utils
import { METRIC_CHOICES } from "../utils";

// Components
import { PencilIcon } from "@heroicons/react/20/solid";
import BackButton from "../../../../components-dev/BackButton";
import NavySegments from "./NavySegments";

interface ReportControlsProps {
  onOpenSearch: () => void;
}

/** Back to the search, Edit lists back to the list builder, and Sales | Qty: in the store list's header, or the report's own for one store. */
const ReportControls = ({ onOpenSearch }: ReportControlsProps) => {
  const { dispatch, metric } = useItemCompsCtx();
  return (
    <>
      <BackButton onClick={onOpenSearch} helpAnchor="search" />
      <button
        type="button"
        onClick={() => dispatch(setCompView("lists"))}
        data-help="edit-lists"
        className="cc-navy-link flex flex-none items-center gap-1 h-[22px] px-1.5 rounded border border-custom-white/20 hover:border-custom-white/40 text-[11px] font-semibold"
      >
        <PencilIcon className="w-3 h-3" />
        Edit lists
      </button>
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
