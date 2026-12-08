// Utils
import { type RollupRow } from "../../../../../api/rollup";
import { countedRows } from "../../../../../utils/hashSubs";
import { SIDES } from "../../utils";
import { amount, changeIn, shortAmount } from "../../utils/format";
import { plural } from "../../utils/lists";
import { changePct, sideOf } from "../../utils/report";
import { storeKey } from "../../utils/rows";
import { WEEKS } from "../../utils/weeks";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CompRow, CompVendorRow } from "../../../../../interfaces/itemComps";
import type { Change, DayRange, Figure, PairCodes, PairRow, WeekPair } from "../../interfaces";
import type { VendorKind, VendorSums } from "../interfaces";

/** A vendor row: name and lists, sales as a bar and a figure, share, change, margin. */
export const VENDOR_COLS = "grid grid-cols-[minmax(152px,1.2fr)_minmax(0,1fr)_78px_48px_62px_52px] gap-2.5 items-center px-2";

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

/** Each list's vendors added together, against each other. A brand is often split across several local bottlers. */
export const supplierRows = (vendors: VendorSums[], priorIn: boolean): PairRow<string>[] => {
  const total = combined(vendors).sales;
  const row = (key: string, label: string, sub: string, of: (sum: ReturnType<typeof combined>) => Change | null): PairRow<string> => {
    const value = (side: Side) => {
      const own = suppliersOf(vendors, side);
      return own.length ? of(combined(own)) : null;
    };
    return { key, label, sub, values: { A: value("A"), B: value("B") } };
  };
  const plain = (text: string): Change => ({ text, up: null });
  return [
    // A million or more is cut short: in full it is wider than its column.
    row("sales", "Sales", "all they sell", (s) => plain(Math.abs(s.sales) < 999500 ? amount(s.sales, "sales") : shortAmount(s.sales, "sales"))),
    row("change", "Change", `vs prior ${WEEKS} weeks`, (s) => (priorIn ? (vsPrior(s.sales, s.prior) ?? null) : null)),
    row("share", "Share", "of all vendors", (s) => (total > 0 ? plain(shareOf(s.sales, total)) : null)),
    row("margin", "Margin", "recorded cost", (s) => plain(vendorMargin(s).text)),
  ];
};

/** Part of the total as a percent. */
export const shareOf = (sales: number, total: number) => (total > 0 ? `${((sales / total) * 100).toFixed(1)}%` : "—");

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

/** The three figures: what direct vendors sold, then how many of them supply each list and the biggest. */
export const vendorFigures = (vendors: VendorSums[], names: Record<Side, string>): Figure[] => {
  const of = (kind: VendorKind) => combined(vendors.filter((v) => v.kind === kind)).sales;
  const left = [of("warehouse") && `warehouse ${amount(of("warehouse"), "sales")}`, of("none") && `no-vendor ${amount(of("none"), "sales")}`].filter(Boolean);
  return [
    {
      key: "direct",
      label: "Direct-delivery sales",
      value: amount(of("direct"), "sales"),
      sub: left.length ? `${left.join(" and ")} not counted` : "Every vendor here delivers direct",
    },
    ...SIDES.map((side): Figure => {
      const own = suppliersOf(vendors, side).filter((v) => v.kind === "direct");
      return {
        key: side,
        label: `${names[side]}'s vendors`,
        side,
        value: plural(own.length, "vendor"),
        sub: own.length ? `Largest: ${own[0].name}` : "None deliver it direct",
        tip: own.map((v) => v.name).join(", "),
      };
    }),
  ];
};

/** A vendor's margin, or why it isn't shown: no cost would read 100%, and a carton's cost against a pack's sale reads -845%. */
export const vendorMargin = ({ sales, cogs }: Pick<VendorSums, "sales" | "cogs">): { text: string; why?: string } => {
  if (cogs <= 0 || sales <= 0) return { text: "—", why: "No cost recorded" };
  const pct = ((sales - cogs) / sales) * 100;
  return pct < -100 ? { text: "—", why: "Hidden: margin out of range" } : { text: `${pct.toFixed(1)}%` };
};
