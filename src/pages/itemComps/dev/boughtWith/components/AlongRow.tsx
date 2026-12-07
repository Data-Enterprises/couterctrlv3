// Utils
import { SIDE_FILL } from "../../../../../components-dev/compare/utils";
import { NEUTRAL_BAR, SIDES } from "../../utils";
import { ALONG_COLS, leanText } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { AlongItem } from "../interfaces";

interface AlongRowProps {
  item: AlongItem;
  rank: number;
  /** The percent at the right end of the scale. */
  scale: number;
  names: Record<Side, string>;
}

/** One item: its share of each list's carts as two joined dots, as figures, and which list it leans to. */
const AlongRow = ({ item, rank, scale, names }: AlongRowProps) => {
  const { share } = item;
  const at = (pct: number) => `${(pct / scale) * 100}%`;
  return (
    <div className={`${ALONG_COLS} h-[34px] border-b border-line_hair text-[13px] tabular-nums`}>
      <span className="text-[12px]">{rank}</span>
      <span className="truncate font-semibold" title={`${item.name} | ${item.code}`}>
        {item.name}
      </span>
      <span className="relative h-3">
        <span className="absolute inset-x-0 top-[5px] h-0.5 bg-fill_muted" />
        <span
          className={`absolute top-[5px] h-0.5 ${NEUTRAL_BAR}`}
          style={{ left: at(Math.min(share.A, share.B)), width: at(Math.abs(share.A - share.B)) }}
        />
        {SIDES.map((s) => (
          <span
            key={s}
            className={`absolute top-0 w-3 h-3 -ml-1.5 rounded-full border-2 border-brand_paper ${SIDE_FILL[s]}`}
            style={{ left: at(share[s]) }}
          />
        ))}
      </span>
      <span className="text-right font-semibold">{share.A.toFixed(1)}%</span>
      <span className="text-right font-semibold">{share.B.toFixed(1)}%</span>
      <span className="truncate text-right text-[12px]">{leanText(share, names)}</span>
    </div>
  );
};

export default AlongRow;
