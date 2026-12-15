// Utils
import { amount } from "../../utils/format";
import { DEAL_BAR, dealShare } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { BasketSums } from "../../interfaces";

interface DealCornerProps {
  side: Side;
  sums: BasketSums[Side];
}

/** The deal box's top left: how many of the list's baskets were on deal, as a figure and a split bar. */
const DealCorner = ({ side, sums }: DealCornerProps) => {
  const share = dealShare(sums);
  return (
    <div className="self-start flex flex-col gap-[3px] max-w-[250px]">
      <span className="cc-caps text-[10.5px]">Baskets on deal</span>
      <span className="flex items-baseline gap-1.5">
        <span className="text-[18px] font-bold leading-6 text-brand_navy">
          {share.pct === null ? "—" : `${share.pct}%`}
        </span>
        <span className="text-[12px]">
          {amount(share.deal, "qty")} of {amount(share.total, "qty")}
        </span>
      </span>
      <span className="flex gap-0.5 h-2 rounded-full overflow-hidden bg-fill_track">
        {share.pct !== null && (
          <>
            <span
              data-share="deal"
              className={DEAL_BAR[side].deal}
              style={{ width: `${share.pct}%` }}
            />
            <span className={`flex-1 ${DEAL_BAR[side].regular}`} />
          </>
        )}
      </span>
    </div>
  );
};

export default DealCorner;
