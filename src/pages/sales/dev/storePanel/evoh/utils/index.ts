// Utils
import { normalizeProductCode } from "../../../../../../utils/productCode";

// Interfaces
import type { ItemMovement, WeekDayItems } from "../../interfaces";
import type { RecapItem } from "../../summary/interfaces";
import type {
  EvohAverages,
  EvohBand,
  EvohCol,
  EvohFlag,
  EvohPair,
  EvohPick,
  EvohRow,
  EvohTally,
  EvohTotals,
  EvohView,
} from "../interfaces";

/** The grid's slides. `brief` names one where the tabs have less room. */
export const SLIDES: { pick: EvohPick; label: string; brief: string }[] = [
  { pick: "all", label: "All items", brief: "All items" },
  { pick: "left", label: "Most value", brief: "Most value" },
  { pick: "neg", label: "Sold more than received", brief: "Negative" },
  { pick: "none", label: "No receiver", brief: "No receiver" },
  { pick: "cost", label: "No cost", brief: "No cost" },
];

/** What each pick is called where it is named beside the column filters. */
const PICK_NAMES: Record<EvohPick, string> = {
  all: "",
  left: "Most value",
  neg: "Sold more than received",
  none: "No receiver",
  cost: "No cost",
  under50: "Under 50% sold",
  under100: "50% to 99% sold",
  out: "All sold",
};

/** The sell-through bands, and each one's bar. */
const BANDS: { pick: EvohPick; label: string; bar: string }[] = [
  { pick: "under50", label: "Under 50%", bar: "bg-brand_navy" },
  { pick: "under100", label: "50% to 99%", bar: "bg-brand_navy" },
  { pick: "out", label: "All sold (100%)", bar: "bg-brand_navy" },
  { pick: "neg", label: "Over 100% (negative)", bar: "bg-severity_critical_text" },
  { pick: "none", label: "No receiver", bar: "bg-severity_watch_text" },
];

/** A tenth of a unit or pound, as the 14 days are counted in. */
const round1 = (n: number) => Math.round(n * 10) / 10;

const sum = <T>(rows: T[], of: (row: T) => number) =>
  rows.reduce((t, r) => t + of(r), 0);

/** The week's items, one each, its days added together. The name and sub dept
 *  are the day's that took the most money, as Summary's list has them. */
export const weekItems = (days: WeekDayItems[]): RecapItem[] => {
  const held = new Map<string, { item: RecapItem; topNet: number }>();
  for (const day of days) {
    for (const item of day.items) {
      const code = normalizeProductCode(item.code);
      const week = held.get(code);
      if (!week) {
        held.set(code, { item: { ...item, code }, topNet: item.net });
        continue;
      }
      const named = item.net > week.topNet ? item : week.item;
      held.set(code, {
        item: {
          ...week.item,
          name: named.name,
          subDeptId: named.subDeptId,
          subDeptName: named.subDeptName,
          units: week.item.units + item.units,
          pounds: week.item.pounds + item.pounds,
          net: week.item.net + item.net,
          cogs: week.item.cogs + item.cogs,
          costed: week.item.costed + item.costed,
        },
        topNet: Math.max(week.topNet, item.net),
      });
    }
  }
  return [...held.values()].map((h) => h.item);
};

const flagOf = (received: number, count: number): EvohFlag =>
  received <= 0 ? "none" : count < 0 ? "neg" : count === 0 ? "out" : "left";

/** One item's line: its 14 days at the week's cost. An item with no cost on
 *  file is valued at its average sold price instead. */
export const evohRow = (item: RecapItem, read: ItemMovement | undefined): EvohRow => {
  const received = read?.movement?.received ?? 0;
  const sold = read?.movement?.sold ?? 0;
  const count = round1(received - sold);
  const weekSold = item.pounds > 0 ? item.pounds : item.units;
  const price = weekSold > 0 ? Math.max(0, item.net / weekSold) : 0;
  const noCost = item.costed <= 0;
  const cost = noCost ? price : item.cogs / item.costed;
  return {
    code: item.code,
    name: item.name,
    subDept: item.subDeptName,
    weighed: read?.weighed ?? item.pounds > 0,
    received,
    sold,
    count,
    sellThru: received > 0 ? (sold / received) * 100 : null,
    cost,
    noCost,
    price,
    value: count * cost,
    priceValue: count * price,
    flag: flagOf(received, count),
    detail: read?.detail,
  };
};

/** What each pick keeps. */
const KEEPS: Record<EvohPick, (r: EvohRow) => boolean> = {
  all: () => true,
  left: (r) => r.flag === "left",
  neg: (r) => r.flag === "neg",
  none: (r) => r.flag === "none",
  cost: (r) => r.noCost,
  under50: (r) => r.flag === "left" && (r.sellThru ?? 0) < 50,
  under100: (r) => r.flag === "left" && (r.sellThru ?? 0) >= 50,
  out: (r) => r.flag === "out",
};

export const pickRows = (rows: EvohRow[], pick: EvohPick) => rows.filter(KEEPS[pick]);

/** The rows the column filters leave. */
export const filterEvoh = (
  rows: EvohRow[],
  { upc, name, depts }: Omit<EvohView, "pick">,
) => {
  const code = upc.trim();
  const words = name.trim().toLowerCase();
  const only = depts.length ? new Set(depts) : null;
  return rows.filter(
    (r) =>
      (!only || only.has(r.subDept)) &&
      (!code || r.code.includes(code)) &&
      (!words || r.name.toLowerCase().includes(words)),
  );
};

/** The slide a pick shows on: a band narrows All items. */
export const slideOf = (pick: EvohPick) =>
  Math.max(0, SLIDES.findIndex((s) => s.pick === pick));

/** A column's figure, for sorting. Nothing received has no sell-through. */
export const colValue = (r: EvohRow, col: EvohCol) => r[col];

/** A slide's own order: the biggest value first, over or under, except the two
 *  slides about what is worth most. */
export const slideOrder = (rows: EvohRow[], pick: EvohPick) => {
  const size = (r: EvohRow) =>
    pick === "left" || pick === "cost" ? r.value : Math.abs(r.value);
  return [...rows].sort((a, b) => size(b) - size(a));
};

/** Whether the grid shows less than its slide holds. */
export const isFiltered = ({ upc, name, depts, pick }: EvohView) =>
  upc.trim() !== "" ||
  name.trim() !== "" ||
  depts.length > 0 ||
  SLIDES[slideOf(pick)].pick !== pick;

/** What the grid is narrowed to, in words. */
export const scopeLabel = ({ upc, name, depts, pick }: EvohView) =>
  [
    depts.length > 1 ? `${depts.length} sub depts` : (depts[0] ?? ""),
    PICK_NAMES[pick],
    name.trim() && `"${name.trim()}"`,
    upc.trim() && `UPC ${upc.trim()}`,
  ]
    .filter(Boolean)
    .join(", ") || "All items";

/** An opened item's columns, as percents of the bigger of its two amounts: what
 *  came in, what sold of it, and the gap between the two. */
export const columnHeights = ({ received, sold, count }: EvohRow) => {
  const top = Math.max(received, sold, 0.1);
  const share = (n: number) => (Math.max(0, n) / top) * 100;
  return {
    received: share(received),
    sold: share(Math.min(received, sold)),
    gap: share(Math.abs(count)),
  };
};

/** What the gap is, in words. */
export const gapText = (r: EvohRow, size: string) =>
  r.flag === "none"
    ? "No receiver in these 14 days"
    : r.flag === "neg"
      ? `${size} more sold than received`
      : r.flag === "out"
        ? "All sold"
        : `${size} left`;

/** The sell-through bands over the rows the column filters leave. */
export const evohBands = (rows: EvohRow[]): EvohBand[] => {
  const bands = BANDS.map((b) => {
    const held = pickRows(rows, b.pick);
    return { ...b, items: held.length, value: sum(held, (r) => r.value) };
  });
  const top = Math.max(1, ...bands.map((b) => Math.abs(b.value)));
  return bands.map((b) => ({ ...b, width: (Math.abs(b.value) / top) * 100 }));
};

const tally = (rows: EvohRow[]): EvohTally => ({
  items: rows.length,
  value: sum(rows, (r) => r.value),
});

/** One average kept apart for units and for pounds. */
const pair = (
  rows: EvohRow[],
  of: (r: EvohRow) => number,
  over: (rows: EvohRow[]) => number,
): EvohPair => {
  const average = (kind: EvohRow[]) => (kind.length ? sum(kind, of) / over(kind) : null);
  return {
    unit: average(rows.filter((r) => !r.weighed)),
    pound: average(rows.filter((r) => r.weighed)),
  };
};

/** The averages over what is on hand, so an item with more of it counts for
 *  more. An item with no cost is left out of the average cost. */
const averagesOf = (rows: EvohRow[]): EvohAverages => {
  const left = pickRows(rows, "left");
  const onHand = (xs: EvohRow[]) => sum(xs, (r) => r.count);
  return {
    items: left.length,
    cost: pair(left.filter((r) => !r.noCost), (r) => r.value, onHand),
    price: pair(left, (r) => r.priceValue, onHand),
    inventory: pair(left, (r) => r.count, (xs) => xs.length),
    value: left.length ? sum(left, (r) => r.value) / left.length : null,
  };
};

/** The KPIs and averages for the rows given, which is always what the grid
 *  shows. Only items with stock left are in the value; what sold more than it
 *  received, or has no receiver, is reported beside it. */
export const evohTotals = (rows: EvohRow[]): EvohTotals => {
  const left = pickRows(rows, "left");
  const negative = pickRows(rows, "neg");
  const arrived = rows.filter((r) => r.flag !== "none");
  const received = sum(arrived, (r) => r.received * r.cost);
  const sold = sum(arrived, (r) => r.sold * r.cost);
  return {
    items: rows.length,
    value: sum(left, (r) => r.value),
    priceValue: sum(left, (r) => r.priceValue),
    received,
    sold,
    sellThru: received > 0 ? (sold / received) * 100 : null,
    negative: tally(negative),
    noReceiver: tally(pickRows(rows, "none")),
    under50: tally(pickRows(rows, "under50")),
    under100: tally(pickRows(rows, "under100")),
    over: tally([...pickRows(rows, "out"), ...negative]),
    averages: averagesOf(rows),
  };
};
