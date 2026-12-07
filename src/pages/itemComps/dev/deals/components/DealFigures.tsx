// Utils
import { formatCurrency2 } from "../../../../../utils";
import { amount } from "../../utils/format";
import { partOf } from "../utils";

// Interfaces
import type { DealItem } from "../interfaces";

interface DealFiguresProps {
  item: DealItem;
}

/** The open item's five figures. */
const DealFigures = ({ item }: DealFiguresProps) => {
  const { regular, deal } = item;
  const deals = item.prices.filter((p) => p.kind === "deal");
  const figures = [
    {
      label: "Regular price",
      value: regular ? formatCurrency2(regular.price) : "Not known",
      sub: regular && regular.high > regular.low ? `${formatCurrency2(regular.low)} to ${formatCurrency2(regular.high)}` : "",
    },
    { label: "Recorded cost", value: item.cost === null ? "—" : formatCurrency2(item.cost), sub: item.cost === null ? "None recorded" : "" },
    { label: "Units on deal", value: partOf(deal.units, item.units), sub: `${amount(deal.units, "qty")} of ${amount(item.units, "qty")}` },
    { label: "Sales on deal", value: partOf(deal.sales, item.sales), sub: `${amount(deal.sales, "sales")} of ${amount(item.sales, "sales")}` },
    { label: "Deal prices", value: String(deals.length), sub: [...new Set(deals.map((p) => p.type))].join(" | ") },
  ];

  return (
    <div className="grid grid-cols-5 divide-x divide-line_hair border-b border-line_hair flex-shrink-0">
      {figures.map((f) => (
        <div key={f.label} className="px-2 pt-2 pb-1.5 text-center min-w-0">
          <div className="text-[10px] cc-caps-strong">{f.label}</div>
          <div className="mt-0.5 text-[14px] font-bold text-content tabular-nums">{f.value}</div>
          <div className="min-h-4 truncate text-[11px] text-content">{f.sub}</div>
        </div>
      ))}
    </div>
  );
};

export default DealFigures;
