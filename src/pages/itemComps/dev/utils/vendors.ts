// Utils
import { type RollupRow } from "../../../../api/rollup";
import { countedRows } from "../../../../utils/hashSubs";
import { SIDES } from ".";
import { changeIn } from "./format";
import { changePct, sideOf } from "./report";
import { storeKey } from "./rows";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { CompRow, CompVendorRow } from "../../../../interfaces/itemComps";
import type { DayRange, PairCodes, VendorSums, WeekPair } from "../interfaces";

/** A vendor's key. Its id and its name: one id is two vendors at two stores. Every sale with no name is one row. */
export const vendorKey = (id: string, name: string) => (name.trim() ? `${id.trim()}|${name.trim().toLowerCase()}` : "none");

/** The warehouse the stores buy through. It carries most brands, so it says little about any one of them. */
const isWarehouse = (name: string) => /\bawg\b|warehouse/i.test(name);

/** A week of vendor totals with its days added together, without fuel, lottery and the like. */
export const compactVendors = (raw: RollupRow[]): CompVendorRow[] => {
  const rows = new Map<string, CompVendorRow>();
  for (const r of countedRows(raw)) {
    const store = storeKey(r.storeid, r.store_number);
    const name = (r.name ?? "").trim();
    const key = `${store}|${vendorKey(r.key, name)}`;
    const held = rows.get(key) ?? { store, id: r.key, name, sales: 0, cogs: 0 };
    held.sales += r.net_sales ?? 0;
    held.cogs += r.cogs ?? 0;
    rows.set(key, held);
  }
  return [...rows.values()];
};

/** Which vendors supplied each list, from the lists' own sales. */
export const listVendors = (rows: CompRow[], codes: PairCodes, store: string | null): Record<Side, Set<string>> => {
  const keys = { A: new Set<string>(), B: new Set<string>() };
  for (const r of rows) {
    const side = sideOf(codes, r.code);
    if (side && r.vendorName && (!store || r.store === store)) keys[side].add(vendorKey(r.vendorId, r.vendorName));
  }
  return keys;
};

/** Every vendor, biggest first, with what it sold in the weeks before. */
export const vendorSums = (
  rows: CompVendorRow[],
  before: CompVendorRow[],
  supplied: Record<Side, Set<string>>,
  store: string | null,
): VendorSums[] => {
  const sums = new Map<string, VendorSums>();
  const add = (r: CompVendorRow, now: boolean) => {
    if (store && r.store !== store) return;
    const key = vendorKey(r.id, r.name);
    const held = sums.get(key) ?? {
      key,
      name: r.name || "No vendor name",
      kind: !r.name ? "none" : isWarehouse(r.name) ? "warehouse" : "direct",
      sales: 0,
      cogs: 0,
      prior: 0,
      lists: SIDES.filter((s) => supplied[s].has(key)),
    };
    if (now) {
      held.sales += r.sales;
      held.cogs += r.cogs;
    } else held.prior += r.sales;
    sums.set(key, held);
  };
  rows.forEach((r) => add(r, true));
  before.forEach((r) => add(r, false));
  return [...sums.values()].filter((v) => v.sales !== 0).sort((a, b) => b.sales - a.sales);
};

/** Some vendors added together. */
export const combined = (vendors: VendorSums[]) =>
  vendors.reduce((t, v) => ({ sales: t.sales + v.sales, cogs: t.cogs + v.cogs, prior: t.prior + v.prior }), { sales: 0, cogs: 0, prior: 0 });

/** The vendors that supply a list. One that supplies both is in each. */
export const suppliersOf = (vendors: VendorSums[], side: Side) => vendors.filter((v) => v.lists.includes(side));

/** What each list's vendors sold week by week, everything they sell. */
export const supplierWeeks = (
  vendorWeeks: Record<string, CompVendorRow[]>,
  now: DayRange[],
  vendors: VendorSums[],
  store: string | null,
): WeekPair[] => {
  const keys = { A: new Set(suppliersOf(vendors, "A").map((v) => v.key)), B: new Set(suppliersOf(vendors, "B").map((v) => v.key)) };
  return now.map((days) => {
    const values = { A: 0, B: 0 };
    for (const r of vendorWeeks[days.end] ?? [])
      for (const side of SIDES) if ((!store || r.store === store) && keys[side].has(vendorKey(r.id, r.name))) values[side] += r.sales;
    return { days, values };
  });
};

/** Part of the total as a percent. */
export const shareOf = (sales: number, total: number) => (total > 0 ? `${((sales / total) * 100).toFixed(1)}%` : "—");

/** A change on the weeks before, or undefined with nothing to compare against. */
export const vsPrior = (now: number, prior: number) => {
  const change = changePct(now, prior);
  return change === null ? undefined : changeIn(change, "%");
};
