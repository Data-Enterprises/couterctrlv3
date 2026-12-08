// Utils
import { SIDES } from "../../utils";
import { alongItems, leanOf, sortedAlong } from "../../utils/along";
import { dealGap, measured, MEASURES } from "../../utils/carts";
import { partOf } from "../../utils/deals";
import { amount, fitAmount, signedAmount } from "../../utils/format";
import { plural } from "../../utils/lists";
import { bucketItems, sold, valueOf } from "../../utils/report";
import { combined, shareOf, suppliersOf, vsPrior } from "../../utils/vendors";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CartPart, CompMetric } from "../../../../../interfaces/itemComps";
import type { BasketSums, Bucket, Change, CompItem, CompReport, DealItem, VendorSums } from "../../interfaces";
import type { CardFigures, MoveFact } from "../interfaces";

/** A line of a card: what it is, then each list. */
export const LINE_COLS = "grid grid-cols-[minmax(0,1fr)_68px_68px] gap-2";

/** The columns of a week chart on its way, in percent of its height. */
export const SKETCH_WEEKS = [52, 46, 58, 44, 62, 50, 56, 48];

/** The same figure worked out for each list. */
const both = <T,>(of: (side: Side) => T): Record<Side, T> => ({ A: of("A"), B: of("B") });

const plain = (text: string): Change => ({ text, up: null });

/** How much of each list went on deal, and its biggest deal. `items` are the ones that had a deal. */
export const dealsCard = (items: DealItem[], report: CompReport, metric: CompMetric): CardFigures => {
  const own = both((s) => items.filter((i) => i.side === s));
  const onDeal = both((s) => own[s].reduce((t, i) => t + valueOf(i.deal, metric), 0));
  // Deals leaves out prices an item only came back at, so its items count here as they do there.
  const dealt = new Map(items.map((i) => [i.code, i]));
  const total = both((s) =>
    report.items.reduce((t, i) => (i.side === s ? t + valueOf(dealt.get(i.code) ?? i.sums.now, metric) : t), 0),
  );
  const what = metric === "qty" ? "units" : "sales";
  return {
    hero: both((s) => partOf(onDeal[s], total[s])),
    heroSub: `of ${what} were on deal`,
    rows: [
      { label: `Deal ${what}`, values: both((s) => plain(fitAmount(onDeal[s], metric))) },
      {
        label: "Items on deal",
        values: both((s) => plain(`${own[s].length} of ${report.items.filter((i) => i.side === s && sold(i.sums.now)).length}`)),
      },
    ],
    caption: "Biggest deal",
    tops: both((s) => {
      const [top] = [...own[s]].sort((a, b) => valueOf(b.deal, metric) - valueOf(a.deal, metric));
      return top ? { name: top.name, value: fitAmount(valueOf(top.deal, metric), metric) } : null;
    }),
    none: "No deals",
  };
};

/** What a deal did to each list's carts, and what else leans to them. */
export const basketsCard = (parts: CartPart[], sums: BasketSums, names: Record<string, string>): CardFigures => {
  const [spend] = MEASURES;
  const items = alongItems(parts, sums, names);
  return {
    hero: both((s) => dealGap(spend, sums[s])?.text ?? "—"),
    heroSub: "spent in a deal cart vs a regular one",
    rows: [
      { label: "Average cart", values: both((s) => plain(measured(spend, sums[s].all))) },
      { label: "Carts", values: both((s) => plain(amount(sums[s].all.carts, "qty"))) },
    ],
    caption: "Bought with, leans most",
    tops: both((s) => {
      const [top] = sortedAlong(items, s);
      const lean = top && leanOf(top.share);
      return lean ? { name: top.name, value: `+${lean.by.toFixed(1)} pts` } : null;
    }),
    none: "Nothing by a point or more",
  };
};

/** Everything each list's vendors sold, and the biggest of them. */
export const vendorsCard = (vendors: VendorSums[], priorIn: boolean): CardFigures => {
  const own = both((s) => suppliersOf(vendors, s));
  const sums = both((s) => combined(own[s]));
  const total = combined(vendors).sales;
  const line = (of: (side: Side) => Change | undefined) => both((s) => (own[s].length ? of(s) : undefined) ?? plain("—"));
  return {
    hero: both((s) => (own[s].length ? fitAmount(sums[s].sales, "sales") : "—")),
    heroSub: "sold by each list's vendors, all items",
    rows: [
      { label: "Vs prior", values: line((s) => (priorIn ? vsPrior(sums[s].sales, sums[s].prior) : undefined)) },
      { label: "Vendor share", values: line((s) => plain(shareOf(sums[s].sales, total))) },
    ],
    caption: "Largest",
    tops: both((s) => (own[s].length ? { name: own[s][0].name, value: fitAmount(own[s][0].sales, "sales") } : null)),
    none: "None deliver it direct",
  };
};

/** The item that gained most and the one that dropped most, then what came and went, both lists together. */
export const moveFacts = (items: CompItem[], metric: CompMetric): MoveFact[] => {
  const changeOf = (list: CompItem[]): Change | null => {
    const by = list.reduce((t, i) => t + valueOf(i.sums.now, metric) - valueOf(i.sums.prior, metric), 0);
    return by ? { text: signedAmount(by, metric), up: by > 0 } : null;
  };
  const most = (label: string, bucket: Bucket): MoveFact => {
    const [top] = bucketItems(items, bucket, metric);
    const change = top ? changeOf([top]) : null;
    return change ? { label, side: top.side, name: top.name, change } : { label, name: "None", change };
  };
  const count = (label: string, bucket: Bucket): MoveFact => {
    const list = bucketItems(items, bucket, metric);
    return { label, name: list.length ? plural(list.length, "item") : "None", change: changeOf(list) };
  };
  return [most("Biggest gain", "more"), most("Biggest drop", "less"), count("New", "new"), count("Stopped", "stopped")];
};

/** The tallest column of either period, so both halves of the chart share a scale. */
export const tallest = ({ weeks }: CompReport, metric: CompMetric) =>
  Math.max(...[...weeks.now, ...weeks.prior].flatMap((w) => SIDES.map((s) => valueOf(w.sums[s], metric))));
