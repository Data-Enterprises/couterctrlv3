// Utils
import { formatCurrency2 } from "../../../../../../utils";

// Interfaces
import type { EvohAmounts, EvohFlag } from "../interfaces";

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

/** An opened item's gap: the end of its sold bar, and the words under it. */
export const GAP: Record<EvohFlag, { bar: string; ink: string }> = {
  left: { bar: "bg-brand_navy/30", ink: "text-content" },
  out: { bar: "bg-brand_navy", ink: "text-content" },
  neg: { bar: "bg-severity_critical_text", ink: "text-severity_critical_text" },
  none: { bar: "bg-severity_watch_text", ink: "text-severity_watch_text" },
};

/** The grid's columns, as Summary's item list lays them out: UPC, description,
 *  sub dept, then the six figures. A narrower panel tightens them. */
export const COLS = "125px minmax(0,1fr) 125px 86px 86px 86px 84px 80px 104px";
export const COLS_NARROW = "100px minmax(0,1fr) 100px 70px 70px 70px 72px 62px 84px";
