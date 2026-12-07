// Hooks
import { useItemCompsCtx } from "../../hooks";

// Utils
import { changeText } from "../../utils";
import { signedAmount } from "../../utils/format";

interface StepCellProps {
  value: number;
  /** Its bar, as a percent of one half of the track. */
  width: number;
}

/** What a step did to one list: the amount, and a bar out from zero, right for a gain and left for a loss. */
const StepCell = ({ value, width }: StepCellProps) => {
  const { metric } = useItemCompsCtx();
  const up = value >= 0;
  return (
    <span className="grid grid-cols-[68px_minmax(0,1fr)] gap-2.5 items-center">
      <span className={`text-right font-semibold tabular-nums ${value ? changeText(up) : ""}`}>{value ? signedAmount(value, metric) : "—"}</span>
      <span className="relative h-2.5">
        <span className="absolute left-1/2 -inset-y-1 w-px bg-brand_line_2" />
        <span
          className={`absolute inset-y-0 ${up ? "left-1/2 rounded-r bg-delta_positive_text/75" : "right-1/2 rounded-l bg-delta_negative_text/75"}`}
          style={{ width: `${width / 2}%` }}
        />
      </span>
    </span>
  );
};

export default StepCell;
