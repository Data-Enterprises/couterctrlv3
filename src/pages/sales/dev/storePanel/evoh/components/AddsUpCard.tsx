// Utils
import { DAY_CARD } from "../../utils";
import { money } from "../utils/format";

// Interfaces
import type { EvohTotals } from "../interfaces";

// Components
import Bar from "../../../../../../components-dev/skeleton/Bar";

interface AddsUpCardProps {
  /** Null while they are on their way. */
  totals: EvohTotals | null;
  /** Closer rows, for a short panel. */
  short: boolean;
}

/** The value on hand, worked out from the KPIs above it. */
const AddsUpCard = ({ totals: t, short }: AddsUpCardProps) => {
  const lines = [
    { label: "Received", value: t && money(t.received) },
    { label: "Less sold", value: t && money(-t.sold) },
    { label: "Change in stock", value: t && money(t.received - t.sold), strong: true },
    { label: "Add back negative items", value: t && `+${money(-t.negative)}` },
    { label: "Est. value on hand", value: t && money(t.value), strong: true },
  ];
  return (
    <div data-help="evoh-adds-up" className={`flex-shrink-0 px-4 ${short ? "pt-2 pb-1" : "pt-3 pb-1.5"} ${DAY_CARD}`}>
      <div className="text-[13px] font-bold">How it adds up</div>
      {lines.map((l) => (
        <div
          key={l.label}
          className={`flex items-center justify-between gap-3 ${short ? "h-[23px] text-[12px]" : "h-[34px] text-[13px]"} border-b border-line_hair last:border-b-0 ${
            l.strong ? "font-bold" : ""
          }`}
        >
          <span>{l.label}</span>
          {l.value === null ? <Bar w="72px" /> : <span className="tabular-nums">{l.value}</span>}
        </div>
      ))}
    </div>
  );
};

export default AddsUpCard;
