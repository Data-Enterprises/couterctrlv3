// Utils
import { normalizeProductCode } from "../../../../../../utils/productCode";

// Interfaces
import type { ItemMovement, WeekDayItems } from "../../interfaces";
import type { RecapItem } from "../../summary/interfaces";
import type {
  EvohAmounts,
  EvohAverages,
  EvohFlag,
  EvohPair,
  EvohPick,
  EvohRow,
  EvohTotals,
} from "../interfaces";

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
  };
};

/** What each pick keeps. */
const KEEPS: Record<EvohPick, (r: EvohRow) => boolean> = {
  all: () => true,
  left: (r) => r.count > 0,
  neg: (r) => r.flag === "neg",
  none: (r) => r.flag === "none",
  cost: (r) => r.noCost,
  flag: (r) => r.flag === "neg" || r.flag === "none",
  under50: (r) => r.flag === "left" && (r.sellThru ?? 0) < 50,
  under100: (r) => r.flag === "left" && (r.sellThru ?? 0) >= 50,
  out: (r) => r.flag === "out",
};

export const pickRows = (rows: EvohRow[], pick: EvohPick) => rows.filter(KEEPS[pick]);

/** The rows the search (name or UPC) and the sub dept filter leave. */
export const filterEvoh = (rows: EvohRow[], search: string, depts: string[]) => {
  const q = search.trim().toLowerCase();
  const only = depts.length ? new Set(depts) : null;
  return rows.filter(
    (r) =>
      (!only || only.has(r.subDept)) &&
      (!q || r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q)),
  );
};

const amounts = (rows: EvohRow[], of: (r: EvohRow) => number): EvohAmounts => ({
  units: sum(rows.filter((r) => !r.weighed), of),
  pounds: sum(rows.filter((r) => r.weighed), of),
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
  const left = rows.filter((r) => r.count > 0);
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
 *  shows. Negative items are kept out of the value and reported beside it. */
export const evohTotals = (rows: EvohRow[]): EvohTotals => {
  const received = sum(rows, (r) => r.received * r.cost);
  const sold = sum(rows, (r) => r.sold * r.cost);
  return {
    items: rows.length,
    value: sum(rows, (r) => Math.max(0, r.value)),
    priceValue: sum(rows, (r) => Math.max(0, r.priceValue)),
    received,
    sold,
    receivedAmounts: amounts(rows, (r) => r.received),
    soldAmounts: amounts(rows, (r) => r.sold),
    negative: sum(rows, (r) => Math.min(0, r.value)),
    sellThru: received > 0 ? (sold / received) * 100 : null,
    negativeItems: pickRows(rows, "neg").length,
    noReceiverItems: pickRows(rows, "none").length,
    averages: averagesOf(rows),
  };
};
