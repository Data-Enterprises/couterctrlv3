// Utils
import { SIDES } from "../../utils";
import { bothOf, changePct, shareOfA, sideOf } from "../../utils/report";
import { priceLabel } from "../../utils/priceTypes";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CompWeek } from "../../../../../interfaces/itemComps";
import type { AggRow } from "../../../../../utils/csvExport";
import type { ByPeriod, CompItem, CompPeriods, LoadState, PairCodes, Period, SideSums } from "../../interfaces";
import type { Sheet } from "../interfaces";

const PERIOD_NAMES: Record<Period, string> = { now: "These weeks", prior: "Weeks before", ly: "Last year" };

/** What Custom can group by. */
export const DIMS = [
  { key: "period", label: "Period" },
  { key: "week", label: "Week ending" },
  { key: "list", label: "List" },
  { key: "store", label: "Store" },
  { key: "item", label: "Item" },
  { key: "upc", label: "UPC" },
  { key: "priceType", label: "Price type" },
  { key: "vendor", label: "Vendor" },
];

export const METRICS = [
  { key: "sales", label: "Net sales" },
  { key: "units", label: "Units" },
  { key: "cost", label: "Recorded cost" },
];

const cents = (v: number) => Math.round(v * 100) / 100;
const tenth = (v: number | null) => (v === null ? "" : Math.round(v * 10) / 10);

/** A list's UPCs in one column, sold or not. */
export const upcSheet = (codes: Set<string>): Sheet => ({ headers: ["UPC"], rows: [...codes].map((c) => [c]) });

/** Every item in both lists with its figures. A period that didn't load is blank, never 0. */
export const itemSheet = (
  items: CompItem[],
  codes: PairCodes,
  listNames: Record<Side, string>,
  names: Record<string, string>,
  state: ByPeriod<LoadState>,
): Sheet => {
  const sold = new Map(items.map((i) => [i.code, i]));
  const when = (period: Period, v: number) => (state[period] === "in" ? cents(v) : "");
  return {
    headers: [
      "List",
      "UPC",
      "Item",
      "Net sales",
      "Units",
      "Prior net sales",
      "Prior units",
      "LY net sales",
      "LY units",
      "Sales change vs prior",
      "Sales change vs prior %",
      "Sales change vs LY %",
    ],
    rows: SIDES.flatMap((side) =>
      [...codes[side]]
        .map((code) => ({ code, sums: sold.get(code)?.sums }))
        .sort((a, b) => (b.sums?.now.sales ?? 0) - (a.sums?.now.sales ?? 0))
        .map(({ code, sums }) => {
          const now = sums?.now.sales ?? 0;
          const prior = sums?.prior.sales ?? 0;
          const ly = sums?.ly.sales ?? 0;
          return [
            listNames[side],
            code,
            names[code] ?? "",
            cents(now),
            cents(sums?.now.units ?? 0),
            when("prior", prior),
            when("prior", sums?.prior.units ?? 0),
            when("ly", ly),
            when("ly", sums?.ly.units ?? 0),
            when("prior", now - prior),
            state.prior === "in" ? tenth(changePct(now, prior)) : "",
            state.ly === "in" ? tenth(changePct(now, ly)) : "",
          ];
        }),
    ),
  };
};

/** Net sales by store: each list, both, and A's share. */
export const storeSheet = (
  stores: { name: string; lists: ByPeriod<SideSums> }[],
  listNames: Record<Side, string>,
  state: ByPeriod<LoadState>,
): Sheet => ({
  headers: ["Store", `${listNames.A} net sales`, `${listNames.B} net sales`, "Both lists", "A's share %", "Prior both lists", "LY both lists"],
  rows: stores.map(({ name, lists }) => [
    name,
    cents(lists.now.A.sales),
    cents(lists.now.B.sales),
    cents(bothOf(lists.now, "sales")),
    tenth(shareOfA(lists.now, "sales")),
    state.prior === "in" ? cents(bothOf(lists.prior, "sales")) : "",
    state.ly === "in" ? cents(bothOf(lists.ly, "sales")) : "",
  ]),
});

/** Custom's rows: every compared item by store, week, price type and vendor, for the periods that are in. */
export const customRows = (
  weeks: Record<string, CompWeek>,
  periods: CompPeriods,
  state: ByPeriod<LoadState>,
  codes: PairCodes,
  listNames: Record<Side, string>,
  names: Record<string, string>,
  stores: Record<string, string>,
  store: string | null,
): AggRow[] =>
  (["now", "prior", "ly"] as const)
    .filter((p) => state[p] === "in")
    .flatMap((period) =>
      periods[period].flatMap((days) =>
        (weeks[days.end]?.rows ?? []).flatMap((r) => {
          const side = sideOf(codes, r.code);
          if (!side || (store && r.store !== store)) return [];
          return [
            {
              period: PERIOD_NAMES[period],
              week: days.end,
              list: listNames[side],
              store: stores[r.store] ?? r.store,
              item: names[r.code] ?? r.code,
              upc: r.code,
              priceType: priceLabel(r.priceType),
              vendor: r.vendorName || "No vendor name",
              sales: r.sales,
              units: r.units,
              cost: r.cogs,
            },
          ];
        }),
      ),
    );

/** A file's name from what it holds, with nothing Windows won't take. */
export const fileName = (...parts: string[]) =>
  `${parts
    .map((p) =>
      p
        .trim()
        .replace(/[^\w-]+/g, "-")
        .replace(/^-+|-+$/g, ""),
    )
    .filter(Boolean)
    .join("_")
    .toLowerCase()}.csv`;
