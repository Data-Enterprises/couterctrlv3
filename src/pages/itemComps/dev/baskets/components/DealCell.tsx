// Hooks
import { useCartLoad } from "../../hooks/carts";

// Utils
import { measured, measureMoved } from "../../utils/carts";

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

/** Deal or regular baskets: the figure, and its change on the weeks before. */
const DealCell = ({ label, now, prior, measure }: DealCellProps) => {
  const state = useCartLoad().state.prior;
  return (
    <div className="min-w-0 px-3 py-2 border-l border-brand_line first:border-l-0">
      <span className="block cc-caps text-[11px] leading-4">{label}</span>
      <span className="block text-[21px] font-bold leading-7">
        {measured(measure, now)}
      </span>
      <span className="flex items-center gap-1 text-[12.5px]">
        <MovedText change={measureMoved(measure, { now, prior }, state)} />
        vs prior
      </span>
    </div>
  );
};

export default DealCell;
