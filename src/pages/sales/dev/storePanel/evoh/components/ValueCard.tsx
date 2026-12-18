// Utils
import { amountsLine, itemCount, money } from "../utils/format";

// Interfaces
import type { EvohTotals } from "../interfaces";

// Components
import Bar from "../../../../../../components-dev/skeleton/Bar";
import TopCard from "./TopCard";

interface ValueCardProps {
  /** Null while they are on their way. */
  totals: EvohTotals | null;
}

/** The value on hand of the items in the grid, and the sum it comes from. */
const ValueCard = ({ totals: t }: ValueCardProps) => {
  const lines = [
    {
      label: "Received",
      note: t && amountsLine(t.receivedAmounts),
      value: t && money(t.received),
    },
    {
      label: "Less sold",
      note: t && amountsLine(t.soldAmounts),
      value: t && money(-t.sold),
    },
    {
      label: "Add back negative",
      note: t && itemCount(t.negativeItems),
      value: t && `+${money(-t.negative)}`,
    },
  ];
  return (
    <TopCard
      title="Est. value on hand"
      helpAnchor="evoh-value"
      aside={
        t && (
          <span className="truncate text-[11px] tabular-nums">
            {money(t.priceValue)} at avg sold price
          </span>
        )
      }
    >
      <div className="flex items-center h-[34px] text-[22px] font-bold tabular-nums">
        {t ? money(t.value) : <Bar w="130px" h={18} />}
      </div>
      {lines.map((l) => (
        <div
          key={l.label}
          className="flex items-baseline gap-2 h-[27px] leading-[26px] text-[12px] tabular-nums border-t border-line_hair"
        >
          <span className="flex-shrink-0">{l.label}</span>
          <span className="truncate text-[11px]" title={l.note ?? undefined}>
            {l.note}
          </span>
          <span className="ml-auto flex-shrink-0 font-semibold">
            {l.value ?? <Bar w="72px" />}
          </span>
        </div>
      ))}
    </TopCard>
  );
};

export default ValueCard;
