// Utils
import { formatCurrency2 } from "../../../../../../utils";

// Interfaces
import type { EvohAmounts, EvohFlag, EvohPair } from "../interfaces";

const minus = (n: number, text: string) => (n < 0 ? `−${text}` : text);

/** Money to the cent, a half cent rounding up. The sliver added is for halves
 *  a computer holds as just under. Nothing after rounding carries no minus. */
export const money = (n: number) => {
  const size = Math.round((Math.abs(n) + 1e-7) * 100) / 100;
  return minus(size && n, formatCurrency2(size));
};

/** Always to a tenth. */
export const tenth = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** "112", or "64.5 lb" for an item sold by weight. */
export const amount = (n: number, weighed: boolean) => {
  const size = Math.abs(n);
  return minus(
    n,
    weighed
      ? `${tenth(size)} lb`
      : size.toLocaleString("en-US", { maximumFractionDigits: 1 }),
  );
};

/** "4,882 units | 1,626.4 lb", leaving out whichever there is none of. */
export const amountsLine = ({ units, pounds }: EvohAmounts) =>
  [
    units || !pounds ? `${amount(units, false)} units` : "",
    pounds ? amount(pounds, true) : "",
  ]
    .filter(Boolean)
    .join(" | ");

export const percent = (n: number | null, places = 0) =>
  n === null ? "—" : `${minus(n, Math.abs(n).toFixed(places))}%`;

export const itemCount = (n: number) =>
  `${n.toLocaleString("en-US")} ${n === 1 ? "item" : "items"}`;

/** An average's figures, a unit and a pound apart, or a dash with neither. */
export const pairFigures = (
  pair: EvohPair,
  show: (n: number) => string,
  unit: string,
  pound: string,
) => {
  const figures = [
    { value: pair.unit, of: unit },
    { value: pair.pound, of: pound },
  ].flatMap((f) => (f.value === null ? [] : [{ value: show(f.value), of: f.of }]));
  return figures.length ? figures : [{ value: "—", of: "" }];
};

/** An item's row: pale red over, pale amber with no receiver, else striped. */
export const ROW_FILL: Record<EvohFlag, string> = {
  left: "even:bg-row_stripe",
  out: "even:bg-row_stripe",
  neg: "bg-severity_critical_bg/45",
  none: "bg-severity_watch_bg/45",
};

/** The two flags a row is tagged with. */
export const TAGS: Partial<Record<EvohFlag, { label: string; tone: string }>> = {
  neg: { label: "Negative", tone: "bg-severity_critical_bg text-severity_critical_text" },
  none: { label: "No receiver", tone: "bg-severity_watch_bg text-severity_watch_text" },
};

/** An opened item's gap: the end of its sold bar, and the words under it. */
export const GAP: Record<EvohFlag, { bar: string; ink: string }> = {
  left: { bar: "bg-brand_navy/30", ink: "text-content" },
  out: { bar: "bg-brand_navy", ink: "text-content" },
  neg: { bar: "bg-severity_critical_text", ink: "text-severity_critical_text" },
  none: { bar: "bg-severity_watch_text", ink: "text-severity_watch_text" },
};

/** The grid's columns: item, sub dept, then the six figures. A narrow grid
 *  puts the sub dept under the item instead. */
export const COLS = "minmax(0,1fr) 96px 72px 72px 80px 74px 72px 92px";
export const COLS_NARROW = "minmax(0,1fr) 66px 66px 72px 66px 64px 84px";
