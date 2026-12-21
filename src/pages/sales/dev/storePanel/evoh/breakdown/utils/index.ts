// Utils
import { averagesOf, pickRows, tally } from "../../utils";
import { amount, itemCount, money, percent, roundTo, tenth } from "../../utils/format";
import { daysLeft, pace } from "../../item/utils";

// Interfaces
import type {
  EvohBreakdown,
  EvohLine,
  EvohPick,
  EvohRow,
  EvohTotals,
} from "../../interfaces";
import type { BreakdownBar, BreakdownItem, DeptAverage } from "../interfaces";

/** The sub dept averages' columns: its name, then the four figures. */
export const AVERAGE_COLS =
  "grid grid-cols-[minmax(0,1fr)_68px_80px_74px_84px] items-center gap-2 px-2";
export const AVERAGE_HEADS = ["Cost", "Sold price", "Count", "EVOH"];

/** The sub depts listed before Show all. */
export const FIRST_DEPTS = 8;

/** The most items a short list names. */
const MOST_ITEMS = 5;

/** The bands of how much has sold, and each one's bar. */
export const BANDS: { pick: EvohPick; label: string; bar: string }[] = [
  { pick: "under50", label: "Under 50%", bar: "bg-brand_navy" },
  { pick: "under100", label: "50% to 99%", bar: "bg-brand_navy" },
  { pick: "out", label: "All sold", bar: "bg-brand_navy" },
  { pick: "neg", label: "Over 100%", bar: "bg-severity_critical_text" },
];

/** A breakdown's name, and the line under it. */
export const breakdownHead = (show: EvohBreakdown, t: EvohTotals) =>
  ({
    value: {
      title: "Est. value on hand",
      sub: `${money(t.value)} at cost | ${money(t.priceValue)} at avg sold price`,
    },
    averages: { title: "Averages", sub: `${itemCount(t.averages.items)} in stock` },
    sellThrough: {
      title: "Sell-through",
      sub:
        t.sellThru === null
          ? "Nothing came in over the 14 days"
          : `${percent(t.sellThru, 1)} sold of what came in, over 14 days`,
    },
  })[show];

const cents = (n: number) => roundTo(n, 2);

/** How the value on hand is reached. Sold takes up the odd cent of rounding, so
 *  the lines always come to the total under them. */
export const valueLines = (t: EvohTotals): EvohLine[] => {
  const back = -t.negative.value;
  const sold = cents(t.received) + cents(back) - cents(t.value);
  return [
    { label: "Received, items with a receiver", value: money(t.received) },
    { label: "Less sold of those items", value: money(-sold) },
    { label: `Add back negative, ${itemCount(t.negative.items)}`, value: `+${money(back)}` },
    { label: "= Est. value on hand", value: money(t.value), total: true },
  ];
};

/** What the stock on hand would make at the week's prices. */
export const marginLines = (t: EvohTotals): EvohLine[] => {
  const margin = cents(t.priceValue) - cents(t.value);
  const share = t.priceValue > 0 ? `, ${percent((margin / t.priceValue) * 100, 1)}` : "";
  return [
    { label: "At avg sold price", value: money(t.priceValue) },
    { label: "Less cost", value: money(-t.value) },
    { label: `= Margin on hand${share}`, value: money(margin), total: true, red: margin < 0 },
  ];
};

/** Rows filed under a name. */
const grouped = (rows: EvohRow[], nameOf: (r: EvohRow) => string) => {
  const out = new Map<string, EvohRow[]>();
  for (const r of rows) {
    const held = out.get(nameOf(r));
    if (held) held.push(r);
    else out.set(nameOf(r), [r]);
  }
  return [...out];
};

/** Each sub dept's value, the biggest first, over or under. */
export const deptBars = (rows: EvohRow[]): BreakdownBar[] => {
  const depts = grouped(rows, (r) => r.subDept)
    .map(([label, held]) => ({ label, ...tally(held) }))
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
  const top = Math.max(1, ...depts.map((d) => Math.abs(d.value)));
  return depts.map((d) => ({ ...d, width: (Math.abs(d.value) / top) * 100 }));
};

/** How many items are in each band of how much has sold. */
export const bandBars = (rows: EvohRow[]) => {
  const bands = BANDS.map((b) => ({ ...b, ...tally(pickRows(rows, b.pick)) }));
  const top = Math.max(1, ...bands.map((b) => b.items));
  return bands.map((b) => ({ ...b, width: (b.items / top) * 100 }));
};

/** Each sub dept's averages, the most valuable items first. What it sells by the
 *  pound is a line of its own. */
export const deptAverages = (rows: EvohRow[]): DeptAverage[] =>
  grouped(pickRows(rows, "left"), (r) => `${r.subDept}${r.weighed ? ", lb" : ""}`)
    .map(([label, held]) => {
      const a = averagesOf(held);
      return {
        dept: held[0].subDept,
        label,
        weighed: held[0].weighed,
        cost: a.cost.unit ?? a.cost.pound,
        price: a.price.unit ?? a.price.pound,
        count: a.inventory.unit ?? a.inventory.pound,
        value: a.value,
      };
    })
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

/** Items whose cost is more than they sold for: usually a cost for a case or a
 *  carton on a single item, which throws the value off. */
export const costAbovePrice = (rows: EvohRow[]): BreakdownItem[] =>
  rows
    .filter((r) => !r.noCost && r.price > 0 && r.cost > r.price)
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
    .slice(0, MOST_ITEMS)
    .map((row) => ({
      row,
      note: `Cost ${money(row.cost)} | sold at ${money(row.price)}`,
      figure: money(row.value),
      red: row.value < 0,
    }));

/** The most valuable items with over half of what came in still there. */
export const slowest = (rows: EvohRow[]): BreakdownItem[] =>
  pickRows(rows, "under50")
    .sort((a, b) => b.value - a.value)
    .slice(0, MOST_ITEMS)
    .map((row) => ({
      row,
      note: `${percent(row.sellThru)} sold | ${amount(row.count, row.weighed)} left`,
      figure: money(row.value),
    }));

/** The items in stock that run out first at what they sell a day. */
export const runningOut = (rows: EvohRow[]): BreakdownItem[] =>
  pickRows(rows, "left")
    .map((row) => ({ row, days: daysLeft(row) ?? Infinity }))
    .filter((r) => r.days < Infinity)
    .sort((a, b) => a.days - b.days)
    .slice(0, MOST_ITEMS)
    .map(({ row, days }) => ({
      row,
      note: `${amount(row.count, row.weighed)} left | sells ${amount(pace(row), row.weighed)} a day`,
      figure: `${tenth(days)} days left`,
    }));
