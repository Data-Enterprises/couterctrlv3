// Hooks
import { useItemCompsCtx } from "../../hooks";

// Utils
import { amount, signedAmount } from "../../utils/format";
import { valueOf } from "../../utils/report";
import { ITEM_COLS } from "../utils";
import { WEEKS } from "../../utils/weeks";

// Interfaces
import type { CompItem } from "../../interfaces";

// Components
import ListBadge from "../../../../../components-dev/compare/ListBadge";

interface BucketSlideProps {
  items: CompItem[];
  /** False until the weeks before are in. */
  ready: boolean;
}

/** One tab's items from both lists, biggest change first. */
const BucketSlide = ({ items, ready }: BucketSlideProps) => {
  const { metric } = useItemCompsCtx();
  if (!ready)
    return <p className="px-2 py-2 text-[12px] text-content">The items show once the prior {WEEKS} weeks are in.</p>;
  if (!items.length) return <p className="px-2 py-2 text-[12px] text-content">None in either list.</p>;

  return (
    <div>
      {items.map((i) => {
        const now = valueOf(i.sums.now, metric);
        const was = valueOf(i.sums.prior, metric);
        return (
          <div key={i.code} className={`${ITEM_COLS} h-[34px] rounded-md even:bg-row_stripe hover:bg-fill_soft`}>
            <ListBadge side={i.side} />
            <span className="truncate text-[13px] font-medium text-content" title={i.name}>
              {i.name}
            </span>
            <span className="text-[12px] text-content tabular-nums">{i.code}</span>
            <span className="text-right text-[13px] font-semibold text-content tabular-nums">{now ? amount(now, metric) : "No sales"}</span>
            <span className="text-right text-[13px] text-content tabular-nums">{was ? amount(was, metric) : "—"}</span>
            <span
              className={`text-right text-[13px] font-semibold tabular-nums ${now >= was ? "text-delta_positive_text" : "text-delta_negative_text"}`}
            >
              {signedAmount(now - was, metric)}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default BucketSlide;
