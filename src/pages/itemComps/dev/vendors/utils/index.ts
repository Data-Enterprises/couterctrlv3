// Utils
import { type RollupRow } from "../../../../../api/rollup";
import { countedRows } from "../../../../../utils/hashSubs";
import { SIDES } from "../../utils";
import { sideOf } from "../../utils/report";
import { storeKey } from "../../utils/rows";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CompRow, CompVendorRow } from "../../../../../interfaces/itemComps";
import type { PairCodes } from "../../interfaces";
import type { VendorSums } from "../interfaces";

/** A vendor row: tick, name, lists, sales, share, margin. */
export const VENDOR_COLS = "grid grid-cols-[18px_minmax(0,1fr)_44px_100px_220px_72px] gap-2.5 items-center px-2";

/** A vendor's key. Its id and its name: one id is two vendors at two stores. Every sale with no name is one row. */
export const vendorKey = (id: string, name: string) => (name.trim() ? `${id.trim()}|${name.trim().toLowerCase()}` : "none");

/** The warehouse the stores buy through. It carries most brands, so it says little about any one of them. */
export const isWarehouse = (name: string) => /\bawg\b|warehouse/i.test(name);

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

/** Every vendor, biggest first. */
export const vendorSums = (
  rows: CompVendorRow[],
  supplied: Record<Side, Set<string>>,
  store: string | null,
  noWarehouse: boolean,
): VendorSums[] => {
  const sums = new Map<string, VendorSums>();
  for (const r of rows) {
    if ((store && r.store !== store) || (noWarehouse && isWarehouse(r.name))) continue;
    const key = vendorKey(r.id, r.name);
    const held = sums.get(key) ?? {
      key,
      name: r.name || "No vendor name",
      sales: 0,
      cogs: 0,
      lists: SIDES.filter((s) => supplied[s].has(key)),
    };
    held.sales += r.sales;
    held.cogs += r.cogs;
    sums.set(key, held);
  }
  return [...sums.values()].filter((v) => v.sales !== 0).sort((a, b) => b.sales - a.sales);
};

/** A vendor's margin, or why it isn't shown: no cost would read 100%, and a carton's cost against a pack's sale reads -845%. */
export const vendorMargin = ({ sales, cogs }: VendorSums): { text: string; why?: string } => {
  if (cogs <= 0 || sales <= 0) return { text: "—", why: "No cost recorded" };
  const pct = ((sales - cogs) / sales) * 100;
  return pct < -100 ? { text: "—", why: "Hidden: margin out of range" } : { text: `${pct.toFixed(1)}%` };
};
