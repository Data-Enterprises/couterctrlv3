// Utils
import { amount } from "../../utils/format";

interface UnitsBarProps {
  units: number;
  /** The most units in the table, which fill the track. */
  most: number;
  /** The bar's colour class. */
  fill: string;
}

/** Units as a bar against the table's biggest, and as a number. */
const UnitsBar = ({ units, most, fill }: UnitsBarProps) => (
  <span className="flex items-center gap-2">
    <span className="flex-1 h-3">
      <span
        className={`block h-full rounded-r ${fill}`}
        style={{ width: `${(units / most) * 100}%` }}
      />
    </span>
    <span className="min-w-11 text-right font-semibold">
      {amount(units, "qty")}
    </span>
  </span>
);

export default UnitsBar;
