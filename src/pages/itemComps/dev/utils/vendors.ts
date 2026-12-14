// Utils
import { type RollupRow } from "../../../../api/rollup";
import { countedRows } from "../../../../utils/hashSubs";
import { SIDES } from ".";
import { changeOf } from "./format";
import { changePct, changePts, marginOf, sideOf } from "./report";
import { CASE_COST, storeKey } from "./rows";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { CompRow, CompVendorRow } from "../../../../interfaces/itemComps";
import type {
  ByPeriod,
  CompPeriods,
  DayRange,
  LoadState,
  Moved,
  PairCodes,
  VendorSums,
  VendorTotal,
  VendorTotals,
  WeekPair,
} from "../interfaces";

/** The one row for every sale with no vendor. */
const NO_VENDOR = "none";

/**
 * A vendor's key. Its id and its name: one id is two vendors at two stores. The server
 * adds every sale with no id together under one of their names, so no id is no vendor.
 */
export const vendorKey = (id: string, name: string) =>
  name.trim() && !/^0*$/.test(id.trim())
    ? `${id.trim()}|${name.trim().toLowerCase()}`
    : NO_VENDOR;

/** The warehouse the stores buy through. It carries most brands, so it says little about any one of them. */
const isWarehouse = (name: string) => /\bawg\b|warehouse/i.test(name);

/**
 * A week of vendor totals with its days added together, without fuel, lottery and the
 * like. A store's day with no cost, or a cost that can only be a case's, counts in its
 * sales and not in its margin.
 */
export const compactVendors = (raw: RollupRow[]): CompVendorRow[] => {
  const rows = new Map<string, CompVendorRow>();
  for (const r of countedRows(raw)) {
    const store = storeKey(r.storeid, r.store_number);
    const name = (r.name ?? "").trim();
    const key = `${store}|${vendorKey(r.key, name)}`;
    const held = rows.get(key) ?? {
      store,
      id: r.key,
      name,
      sales: 0,
      costed: 0,
      cogs: 0,
    };
    const sales = r.net_sales ?? 0;
    const cogs = r.cogs ?? 0;
    held.sales += sales;
    if (cogs > 0 && cogs <= sales * CASE_COST) {
      held.costed += sales;
      held.cogs += cogs;
    }
    rows.set(key, held);
  }
  return [...rows.values()];
};

/** Which vendors supplied each list, from the lists' own sales. */
export const listVendors = (
  rows: CompRow[],
  codes: PairCodes,
  store: string | null,
): Record<Side, Set<string>> => {
  const keys = { A: new Set<string>(), B: new Set<string>() };
  for (const r of rows) {
    const side = sideOf(codes, r.code);
    const key = vendorKey(r.vendorId, r.vendorName);
    if (side && key !== NO_VENDOR && (!store || r.store === store))
      keys[side].add(key);
  }
  return keys;
};

/** A row's vendor as it is called in the report's weeks. A store that has renamed one since keeps its id, so the id finds it. */
const keyNow = (rows: CompVendorRow[]) => {
  const named = new Set(
    rows.map((r) => `${r.store}|${vendorKey(r.id, r.name)}`),
  );
  const byId = new Map(
    rows.map((r) => [`${r.store}|${r.id}`, vendorKey(r.id, r.name)]),
  );
  return (r: CompVendorRow) => {
    const own = vendorKey(r.id, r.name);
    return named.has(`${r.store}|${own}`)
      ? own
      : (byId.get(`${r.store}|${r.id}`) ?? own);
  };
};

const noTotal = (): VendorTotal => ({ sales: 0, costed: 0, cogs: 0 });

const addTotal = (to: VendorTotal, from: VendorTotal) => {
  to.sales += from.sales;
  to.costed += from.costed;
  to.cogs += from.cogs;
};

/** Every vendor, biggest first, with what it sold in the weeks before. One that has stopped since is kept, so the weeks before add up to all they sold. */
export const vendorSums = (
  rows: CompVendorRow[],
  before: CompVendorRow[],
  supplied: Record<Side, Set<string>>,
  store: string | null,
): VendorSums[] => {
  const sums = new Map<string, VendorSums>();
  const keyOf = keyNow(rows);
  const add = (r: CompVendorRow, now: boolean) => {
    if (store && r.store !== store) return;
    const key = keyOf(r);
    const held = sums.get(key) ?? {
      key,
      name: key === NO_VENDOR ? "No vendor name" : r.name,
      kind:
        key === NO_VENDOR
          ? "none"
          : isWarehouse(r.name)
            ? "warehouse"
            : "direct",
      ...noTotal(),
      prior: noTotal(),
      lists: SIDES.filter((s) => supplied[s].has(key)),
    };
    addTotal(now ? held : held.prior, r);
    sums.set(key, held);
  };
  rows.forEach((r) => add(r, true));
  before.forEach((r) => add(r, false));
  return [...sums.values()]
    .filter((v) => v.sales !== 0 || v.prior.sales !== 0)
    .sort((a, b) => b.sales - a.sales);
};

/** Some vendors added together. */
export const combined = (vendors: VendorSums[]): VendorTotals => {
  const total = { ...noTotal(), prior: noTotal() };
  for (const v of vendors) {
    addTotal(total, v);
    addTotal(total.prior, v.prior);
  }
  return total;
};

/** The vendors that supply a list. One that supplies both is in each. */
export const suppliersOf = (vendors: VendorSums[], side: Side) =>
  vendors.filter((v) => v.lists.includes(side));

/** What each list's vendors sold week by week, everything they sell, in both periods. */
export const supplierWeeks = (
  vendorWeeks: Record<string, CompVendorRow[]>,
  periods: CompPeriods,
  vendors: VendorSums[],
  store: string | null,
): ByPeriod<WeekPair[]> => {
  const keyOf = keyNow(periods.now.flatMap((d) => vendorWeeks[d.end] ?? []));
  const keys = {
    A: new Set(suppliersOf(vendors, "A").map((v) => v.key)),
    B: new Set(suppliersOf(vendors, "B").map((v) => v.key)),
  };
  const pairOf = (days: DayRange): WeekPair => {
    const values = { A: 0, B: 0 };
    for (const r of vendorWeeks[days.end] ?? []) {
      if (store && r.store !== store) continue;
      const key = keyOf(r);
      for (const side of SIDES)
        if (keys[side].has(key)) values[side] += r.sales;
    }
    return { days, values };
  };
  return { now: periods.now.map(pairOf), prior: periods.prior.map(pairOf) };
};

/** Part of the total, 0 to 100, or null with no total. */
export const sharePct = (sales: number, total: number) =>
  total > 0 ? (sales / total) * 100 : null;

/** Part of the total as a percent. */
export const shareOf = (sales: number, total: number) => {
  const share = sharePct(sales, total);
  return share === null ? "—" : `${share.toFixed(1)}%`;
};

/** How some vendors' sales, share of `all` and margin moved since the weeks before. One with no sales then has nothing to compare against. */
export const vendorMoves = (
  own: VendorTotals,
  all: VendorTotals,
  prior: LoadState,
): Record<"sales" | "share" | "margin", Moved> => {
  const then = own.prior.sales > 0;
  return {
    sales: changeOf({ prior }, changePct(own.sales, own.prior.sales), "%"),
    share: changeOf(
      { prior },
      then
        ? changePts(
            sharePct(own.sales, all.sales),
            sharePct(own.prior.sales, all.prior.sales),
          )
        : null,
      " pts",
    ),
    margin: changeOf(
      { prior },
      then ? changePts(marginOf(own), marginOf(own.prior)) : null,
      " pts",
    ),
  };
};
