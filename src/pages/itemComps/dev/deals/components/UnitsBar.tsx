// Utils
import { amount } from "../../utils/format";

// Interfaces
import type { Moved } from "../../interfaces";

// Components
import ValueOver from "../../components/ValueOver";

interface UnitsBarProps {
  units: number;
  /** The most units in the table, which fill the track. */
  most: number;
  /** The bar's colour class. */
  fill: string;
  /** Their change on the prior weeks, where it is shown. */
  change?: Moved;
}

/** Units as a bar against the table's biggest, and as a number. */
const UnitsBar = ({ units, most, fill, change }: UnitsBarProps) => (
  <span className="flex items-center gap-2">
    <span className="flex-1 h-3">
      <span
        className={`block h-full rounded-r cc-bar-x ${fill}`}
        style={{ width: `${(units / most) * 100}%` }}
      />
    </span>
    <span className="min-w-12">
      <ValueOver change={change}>{amount(units, "qty")}</ValueOver>
    </span>
  </span>
);

export default UnitsBar;
