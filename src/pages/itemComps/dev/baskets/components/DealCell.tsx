// Hooks
import { useCartLoad } from "../../hooks/carts";

// Utils
import { measured, measureMoved } from "../../utils/carts";
import { WEEKS } from "../../utils/weeks";

// Interfaces
import type { CartSums } from "../../../../../interfaces/itemComps";
import type { CartMeasure } from "../../interfaces";

// Components
import MovedText from "../../components/MovedText";

interface DealCellProps {
  label: string;
  now: CartSums;
  prior: CartSums;
  measure: CartMeasure;
}

/** Deal or regular baskets: the last weeks' figure, then its change on the weeks before. */
const DealCell = ({ label, now, prior, measure }: DealCellProps) => {
  const state = useCartLoad().state.prior;
  return (
    <div className="min-w-0 px-3 py-2 border-l border-brand_line first:border-l-0">
      <span className="block pb-1 cc-caps text-[11px] leading-4">{label}</span>
      <span className="flex items-center justify-between gap-2 h-6 border-b border-line_hair">
        <span className="truncate">Last {WEEKS} weeks</span>
        <span className="font-semibold">{measured(measure, now)}</span>
      </span>
      <span className="flex items-center justify-between gap-2 h-6">
        <span>Vs prior</span>
        <span className="font-semibold">
          <MovedText change={measureMoved(measure, { now, prior }, state)} />
        </span>
      </span>
    </div>
  );
};

export default DealCell;
