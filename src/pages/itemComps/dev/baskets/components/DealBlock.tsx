// Hooks
import { useState } from "react";
import { useCartSums } from "../../hooks/carts";
import { useSideNames } from "../../hooks/report";
import { useBasketScope } from "../seeBaskets/hooks";

// Utils
import { changeText } from "../../utils";
import { dealGap } from "../../utils/carts";
import { SIDE_RULE } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CartMeasure } from "../../interfaces";

// Components
import SideDot from "../../components/SideDot";
import SeeBaskets from "../seeBaskets/SeeBaskets";
import DealBox from "./DealBox";

interface DealBlockProps {
  side: Side;
  measure: CartMeasure;
}

/** One list's deal baskets against its regular ones: the gap as a headline, then the two side by side. */
const DealBlock = ({ side, measure }: DealBlockProps) => {
  const names = useSideNames();
  const { now, prior } = useCartSums();
  const scope = useBasketScope();
  const [seeing, setSeeing] = useState<boolean>(false);
  const gap = dealGap(measure, now[side]);

  return (
    <div className="min-w-0">
      <span
        className={`flex items-center gap-1.5 pb-[5px] border-b-2 cc-caps text-[11px] leading-4 ${SIDE_RULE[side]}`}
      >
        <SideDot side={side} small />
        <span className="truncate">{names[side]}</span>
        <button
          type="button"
          disabled={!scope}
          title={scope ? undefined : "Pick a store to see its baskets"}
          onClick={() => setSeeing(true)}
          className="ml-auto cc-btn-outline px-2 py-0.5 rounded-md bg-custom-white normal-case tracking-normal text-[11px] text-brand_navy disabled:opacity-50"
        >
          See baskets ›
        </button>
      </span>
      <p className="flex items-baseline gap-1.5 pt-2 text-[13.5px] whitespace-nowrap tabular-nums">
        <span
          className={`text-[20px] font-bold leading-7 ${changeText(gap?.up ?? null)}`}
        >
          {gap?.text ?? "—"}
        </span>
        on deal vs regular
      </p>
      <DealBox
        side={side}
        now={now[side]}
        prior={prior[side]}
        measure={measure}
      />
      {seeing && <SeeBaskets side={side} onClose={() => setSeeing(false)} />}
    </div>
  );
};

export default DealBlock;
