// Utils
import { formatCurrency2 } from "../../../../../../utils";
import { weight3 } from "../../utils";

// Interfaces
import type { EvohFlag } from "../interfaces";

const minus = (n: number, text: string) => (n < 0 ? `−${text}` : text);

/** To so many places, a half rounding up whichever side of zero it is on. The
 *  sliver added is for halves a computer holds as just under. The screen and
 *  the export both round with it, so they always say the same. */
export const roundTo = (n: number, places: number) => {
  const by = 10 ** places;
  const size = Math.round((Math.abs(n) + 1e-7) * by) / by;
  return n < 0 && size ? -size : size;
};

/** Money to the cent. */
export const money = (n: number) => {
  const cents = roundTo(n, 2);
  return minus(cents, formatCurrency2(Math.abs(cents)));
};

/** Always to a tenth. */
export const tenth = (n: number) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** "112", or "64.500 lb" for an item sold by weight; `unit` off leaves out the
 *  lb where a column has no room for it. */
export const amount = (n: number, weighed: boolean, unit = true) => {
  const size = Math.abs(n);
  return minus(
    n,
    weighed
      ? `${weight3(size)}${unit ? " lb" : ""}`
      : size.toLocaleString("en-US", { maximumFractionDigits: 1 }),
  );
};

export const percent = (n: number | null, places = 0) =>
  n === null ? "—" : `${minus(n, Math.abs(roundTo(n, places)).toFixed(places))}%`;

export const itemCount = (n: number) =>
  `${n.toLocaleString("en-US")} ${n === 1 ? "item" : "items"}`;

/** An opened item's gap: the top of its sold column, and the words beside its value. */
export const GAP: Record<EvohFlag, { bar: string; ink: string }> = {
  left: { bar: "bg-brand_navy/30", ink: "text-content" },
  out: { bar: "bg-brand_navy", ink: "text-content" },
  neg: { bar: "bg-severity_critical_text", ink: "text-severity_critical_text" },
  none: { bar: "bg-severity_watch_text", ink: "text-severity_watch_text" },
};

/** The grid's columns, as Summary's item list lays them out: UPC, description,
 *  sub dept, then the six figures. A narrower panel tightens them. */
export const COLS = "125px minmax(0,1fr) 125px 92px 92px 92px 84px 80px 104px";
export const COLS_NARROW = "100px minmax(0,1fr) 100px 80px 80px 80px 72px 62px 84px";
