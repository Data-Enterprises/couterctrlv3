// Utils
import { type RollupRow } from "../../../../../api/rollup";
import { countedRows } from "../../../../../utils/hashSubs";
import { SIDES } from "../../utils";
import { amount, changeIn } from "../../utils/format";
import { plural } from "../../utils/lists";
import { changePct, sideOf } from "../../utils/report";
import { storeKey } from "../../utils/rows";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CompRow, CompVendorRow } from "../../../../../interfaces/itemComps";
import type { Figure, PairCodes } from "../../interfaces";
import type { VendorKind, VendorSums } from "../interfaces";

/** A vendor row: tick, name, lists, sales as a bar and a figure, share, change, margin. */
export const VENDOR_COLS = "grid grid-cols-[18px_minmax(0,1fr)_42px_minmax(0,1.1fr)_54px_64px_56px] gap-3 items-center px-2";

/** How many vendors are listed before the rest share a row. */
const TOP_VENDORS = 20;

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

/** The rows to list, and the small vendors the last row stands for. The lists' own vendors always get a row; sales with no vendor go last. */
export const vendorRows = (vendors: VendorSums[], all: boolean): { shown: VendorSums[]; rest: VendorSums[]; unnamed: VendorSums | undefined } => {
  const named = vendors.filter((v) => v.kind !== "none");
  const small = all ? [] : named.filter((v, i) => i >= TOP_VENDORS && !v.lists.length);
  const rest = small.length > 1 ? small : [];
  return { shown: named.filter((v) => !rest.includes(v)), rest, unnamed: vendors.find((v) => v.kind === "none") };
};

/** A change on the weeks before, or undefined with nothing to compare against. */
export const vsPrior = (now: number, prior: number) => {
  const change = changePct(now, prior);
  return change === null ? undefined : changeIn(change, "%");
};

/** The three figures: what direct vendors sold, how many of them supply the lists, and the biggest of those. */
export const vendorFigures = (vendors: VendorSums[], names: Record<Side, string>, priorIn: boolean): Figure[] => {
  const of = (kind: VendorKind) => combined(vendors.filter((v) => v.kind === kind)).sales;
  const left = [of("warehouse") && `warehouse ${amount(of("warehouse"), "sales")}`, of("none") && `no-vendor ${amount(of("none"), "sales")}`].filter(Boolean);
  const lists = vendors.filter((v) => v.kind === "direct" && v.lists.length);
  const supply = SIDES.map((s) => `${lists.filter((v) => v.lists.includes(s)).length} ${names[s]}`).join(", ");
  const top = lists[0];
  return [
    {
      key: "direct",
      label: "Direct-delivery sales",
      value: amount(of("direct"), "sales"),
      sub: left.length ? `${left.join(" and ")} not counted` : "Every vendor here delivers direct",
    },
    {
      key: "lists",
      label: "Vendors supplying your lists",
      value: plural(lists.length, "vendor"),
      sub: lists.length ? `${amount(combined(lists).sales, "sales")} | ${supply}` : "None deliver them direct",
    },
    {
      key: "top",
      label: "Largest list vendor",
      value: top?.name ?? "—",
      change: top && priorIn ? vsPrior(top.sales, top.prior) : undefined,
      sub: top ? `${amount(top.sales, "sales")}${priorIn && top.prior > 0 ? ` | vs prior ${amount(top.prior, "sales")}` : ""}` : "",
      tip: top?.name,
    },
  ];
};

/** A vendor's margin, or why it isn't shown: no cost would read 100%, and a carton's cost against a pack's sale reads -845%. */
export const vendorMargin = ({ sales, cogs }: Pick<VendorSums, "sales" | "cogs">): { text: string; why?: string } => {
  if (cogs <= 0 || sales <= 0) return { text: "—", why: "No cost recorded" };
  const pct = ((sales - cogs) / sales) * 100;
  return pct < -100 ? { text: "—", why: "Hidden: margin out of range" } : { text: `${pct.toFixed(1)}%` };
};
