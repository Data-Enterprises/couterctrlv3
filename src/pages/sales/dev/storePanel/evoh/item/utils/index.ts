// Utils
import { fmtRangeLabel } from "../../../../../../../utils/dateLabels";
import { shiftIso } from "../../../../../../../utils/grading";
import { MOVEMENT_DAYS } from "../../../../../../../utils/stockMovement";
import { roundCount } from "../../../utils";
import { money, percent, tenth } from "../../utils/format";

// Interfaces
import type { MovementDetail } from "../../../interfaces";
import type { EvohLine, EvohRow } from "../../interfaces";
import type { DeptStanding, MovementLine, MovementWeek } from "../interfaces";

/** The week table's columns: the dates, then its four figures. */
export const WEEK_COLS =
  "grid grid-cols-[minmax(0,1fr)_70px_70px_60px_70px] items-center gap-2";
export const WEEK_HEADS = ["Received", "Sold", "Price", "Count"];

/** "12/12" */
export const shortDate = (iso: string) => {
  const [, month, day] = iso.split("-").map(Number);
  return `${month}/${day}`;
};

/** "Sat, 12/12" */
const dayLabel = (iso: string) =>
  `${new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" })}, ${shortDate(iso)}`;

const total = (xs: number[]) => xs.reduce((t, n) => t + n, 0);

/**
 * The 14 days as two weeks, newest first, each with its days.
 *
 * Count is a running one: everything received up to the end of that line less
 * everything sold, so the top line always ends on the item's own count.
 */
export const movementWeeks = (
  { start, sold, net, receivers }: MovementDetail,
  weighed: boolean,
): MovementWeek[] => {
  const dates = sold.map((_, i) => shiftIso(start, i));
  const received = dates.map((d) =>
    total(receivers.filter((r) => r.date === d).map((r) => r.qty)),
  );
  const upTo = (xs: number[], to: number) => roundCount(total(xs.slice(0, to)), weighed);
  const span = (label: string, from: number, to: number): MovementLine => {
    const units = total(sold.slice(from, to));
    return {
      label,
      received: total(received.slice(from, to)),
      sold: units,
      price: units > 0 ? total(net.slice(from, to)) / units : null,
      count: roundCount(upTo(received, to) - upTo(sold, to), weighed),
    };
  };
  return [7, 0].map((from) => ({
    ...span(fmtRangeLabel(dates[from], dates[from + 6]), from, from + 7),
    days: [6, 5, 4, 3, 2, 1, 0].map((i) =>
      span(dayLabel(dates[from + i]), from + i, from + i + 1),
    ),
  }));
};

/** What sells a day, over the 14 days. */
export const pace = (r: EvohRow) => r.sold / MOVEMENT_DAYS;

/** How long what is left lasts at that pace. Null when nothing says: no stock
 *  to count, or nothing sold. */
export const daysLeft = (r: EvohRow) =>
  r.flag === "out" ? 0 : r.flag === "left" && r.sold > 0 ? r.count / pace(r) : null;

/** The figures beside an item's two columns. */
export const itemFacts = (r: EvohRow): EvohLine[] => {
  const left = daysLeft(r);
  const margin = r.noCost || r.price <= 0 ? null : ((r.price - r.cost) / r.price) * 100;
  return [
    { label: "Sell-through", value: percent(r.sellThru, 1) },
    { label: "Days left", value: left === null ? "—" : left === 0 ? "0" : tenth(left) },
    { label: r.weighed ? "Cost a lb" : "Cost each", value: r.noCost ? "—" : money(r.cost) },
    { label: "Avg sold price", value: money(r.price) },
    { label: "Margin", value: percent(margin, 1) },
  ];
};

/** Null for an item with no stock left to rank. */
export const deptStanding = (r: EvohRow, rows: EvohRow[]): DeptStanding | null => {
  if (r.flag !== "left") return null;
  const peers = rows.filter((p) => p.flag === "left" && p.subDept === r.subDept);
  const value = total(peers.map((p) => p.value));
  return {
    rank: peers.filter((p) => p.value > r.value).length + 1,
    items: peers.length,
    value,
    share: value > 0 ? (r.value / value) * 100 : 0,
  };
};
