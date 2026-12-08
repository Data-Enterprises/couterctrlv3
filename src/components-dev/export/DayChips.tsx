// Utils
import { fmtDayLabel } from "../../utils/dateLabels";

// Components
import OptionChips from "./OptionChips";

interface DayChipsProps {
  /** The week's dates, in order. */
  weekDates: string[];
  /** The days picked; none means the whole week. */
  days: Set<string>;
  onAll: () => void;
  onToggle: (iso: string) => void;
  /** What the pick covers, in a line. */
  hint?: string;
}

/** An export's days: all week, or any of its days. */
const DayChips = ({ weekDates, days, onAll, onToggle, hint }: DayChipsProps) => (
  <OptionChips
    label="Days"
    chips={[{ id: "", label: "All week" }, ...weekDates.map((iso) => ({ id: iso, label: fmtDayLabel(iso) }))]}
    on={(id) => (id ? days.has(id) : days.size === 0)}
    onPick={(id) => (id ? onToggle(id) : onAll())}
    hint={hint}
  />
);

export default DayChips;
