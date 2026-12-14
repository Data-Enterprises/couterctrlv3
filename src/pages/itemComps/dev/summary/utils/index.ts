// Utils
import { SIDES } from "../../utils";
import { leanOf, sortedAlong } from "../../utils/along";
import { measured, measureMoved, MEASURES } from "../../utils/carts";
import {
  amount,
  changeIn,
  changeOf,
  fitAmount,
  signedAmount,
} from "../../utils/format";
import { plural } from "../../utils/lists";
import { plain } from "../../utils/readouts";
import { bucketItems, changePct, changePts, valueOf } from "../../utils/report";
import {
  combined,
  shareOf,
  sharePct,
  suppliersOf,
  vendorMoves,
} from "../../utils/vendors";
import { WEEKS } from "../../utils/weeks";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CompMetric } from "../../../../../interfaces/itemComps";
import type {
  AlongItem,
  BasketSums,
  Bucket,
  ByPeriod,
  Change,
  CompItem,
  CompReport,
  DealItem,
  LoadState,
  Period,
  Readout,
  VendorSums,
  WeekSums,
} from "../../interfaces";
import type {
  CardBlock,
  CardFigures,
  CardLine,
  LineCell,
  MoveFact,
} from "../interfaces";

/** A line of a card: what it is, then each list. */
export const LINE_COLS = "grid grid-cols-[minmax(0,1fr)_68px_68px] gap-2";

/** What Movement's facts are called, also shown while they load. */
export const FACTS = ["Biggest gain", "Biggest drop", "New", "Stopped"];

/** The same figure worked out for each list. */
const both = <T>(of: (side: Side) => T): Record<Side, T> => ({
  A: of("A"),
  B: of("B"),
});

/** How many items a count's tooltip names. */
const NAMED = 6;

/** What the figure was in the weeks before, or that they didn't load. */
const wasText = (prior: LoadState, was: string) =>
  prior === "failed" ? "didn't load" : was;

/** A figure as a card's line shows it, in plain text. */
const plainCell = (text?: string): LineCell =>
  text === undefined ? null : { text, up: null };

/** A card's lines: the change and what it was, then the second figure and its change. What it was waits with the change. */
export const cardLines = ({ labels, sides }: CardFigures): CardLine[] => [
  { label: "Vs prior", cells: both((s) => sides[s].change ?? null) },
  {
    label: `Prior ${WEEKS} weeks`,
    cells: both((s) =>
      sides[s].change === "loading" ? "loading" : plainCell(sides[s].was),
    ),
  },
  { label: labels.second, cells: both((s) => plainCell(sides[s].second?.value)) },
  { label: labels.moved, cells: both((s) => sides[s].second?.change ?? null) },
];

/** What each list sold on deal across the 4 weeks, how much of its sales that was, and its biggest deal. `items` are the ones that had a deal, and `before` is every item in the weeks before. */
export const dealsCard = (
  items: DealItem[],
  before: Partial<Record<string, DealItem>>,
  report: CompReport,
  metric: CompMetric,
  prior: LoadState,
): CardFigures => {
  const dealt = {
    now: items,
    prior: Object.values(before).filter((i) => i && i.deal.units > 0),
  } as ByPeriod<DealItem[]>;
  const sumsOf = (side: Side, period: Period) => {
    // Deals leaves out prices an item only came back at, so its items count here as they do there.
    const own = new Map(
      dealt[period].filter((i) => i.side === side).map((i) => [i.code, i]),
    );
    const deal = [...own.values()].reduce(
      (t, i) => t + valueOf(i.deal, metric),
      0,
    );
    const all = report.items.reduce(
      (t, i) =>
        i.side === side
          ? t + valueOf(own.get(i.code) ?? i.sums[period], metric)
          : t,
      0,
    );
    return { deal, all };
  };
  const sides = both<CardBlock>((side) => {
    const [now, then] = [sumsOf(side, "now"), sumsOf(side, "prior")];
    const [top] = items
      .filter((i) => i.side === side)
      .sort((a, b) => valueOf(b.deal, metric) - valueOf(a.deal, metric));
    return {
      value: fitAmount(now.deal, metric),
      change: changeOf({ prior }, changePct(now.deal, then.deal), "%"),
      was: wasText(prior, fitAmount(then.deal, metric)),
      second: {
        value: shareOf(now.deal, now.all),
        change: changeOf(
          { prior },
          changePts(sharePct(now.deal, now.all), sharePct(then.deal, then.all)),
          " pts",
        ),
      },
      top: top
        ? {
            name: top.name,
            value: fitAmount(valueOf(top.deal, metric), metric),
          }
        : null,
      none: "No deals",
    };
  });
  return {
    labels: {
      second: metric === "qty" ? "Unit share on deal" : "Share on deal",
      moved: "Share vs prior",
      top: "Biggest deal",
    },
    sides,
  };
};

/** Each list's average basket, how many there were, and what else leans to them, once `along` says that is in. */
export const basketsCard = (
  { now, prior }: ByPeriod<BasketSums>,
  items: AlongItem[],
  state: LoadState,
  along: LoadState,
): CardFigures => {
  const [spend] = MEASURES;
  const sides = both<CardBlock>((side) => {
    const [all, then] = [now[side].all, prior[side].all];
    const [top] = sortedAlong(items, side);
    const lean = top && leanOf(top.share);
    const named = lean
      ? { name: top.name, value: `${lean.by.toFixed(1)} pts` }
      : null;
    return {
      value: measured(spend, all),
      change: measureMoved(spend, { now: all, prior: then }, state),
      was: wasText(state, measured(spend, then)),
      second: {
        value: amount(all.carts, "qty"),
        change: changeOf({ prior: state }, changePct(all.carts, then.carts), "%"),
      },
      top: along === "loading" ? "loading" : along === "in" ? named : null,
      none:
        along === "failed"
          ? "Bought with didn't load"
          : "Nothing leans to it by a point",
    };
  });
  return {
    labels: {
      second: "Baskets",
      moved: "Baskets vs prior",
      top: "Bought with, leans most",
    },
    sides,
  };
};

/** Everything each list's vendors sold across the 4 weeks, their share of all vendor sales, and the biggest of them. */
export const vendorsCard = (
  vendors: VendorSums[],
  prior: LoadState,
): CardFigures => {
  const all = combined(vendors);
  const sides = both<CardBlock>((side) => {
    const own = suppliersOf(vendors, side);
    const none = "None deliver it direct";
    if (!own.length) return { value: "—", top: null, none };
    const sums = combined(own);
    const moves = vendorMoves(sums, all, prior);
    return {
      value: fitAmount(sums.sales, "sales"),
      change: moves.sales,
      was: wasText(prior, fitAmount(sums.prior.sales, "sales")),
      second: {
        value: shareOf(sums.sales, all.sales),
        change: moves.share,
      },
      top: {
        name: own[0].name,
        value: fitAmount(own[0].sales, "sales"),
      },
      none,
    };
  });
  return {
    labels: {
      second: "Vendor share",
      moved: "Share vs prior",
      top: "Largest",
    },
    sides,
  };
};

/** One item in both periods. */
const itemReadout = (
  { code, name, sums }: CompItem,
  metric: CompMetric,
): Readout => {
  const [now, prior] = [valueOf(sums.now, metric), valueOf(sums.prior, metric)];
  const pct = changePct(now, prior);
  return {
    title: name,
    rows: [
      { label: "UPC", values: [plain(code)] },
      { label: `Last ${WEEKS} weeks`, values: [plain(amount(now, metric))] },
      { label: `Prior ${WEEKS} weeks`, values: [plain(amount(prior, metric))] },
      ...(pct === null
        ? []
        : [{ label: "Change", values: [changeIn(pct, "%")] }]),
    ],
  };
};

/** The biggest of the items that came or went, with what they sold. */
const namesReadout = (
  title: string,
  list: CompItem[],
  period: Period,
  metric: CompMetric,
): Readout => {
  const value = (items: CompItem[]) => [
    plain(
      amount(
        items.reduce((t, i) => t + valueOf(i.sums[period], metric), 0),
        metric,
      ),
    ),
  ];
  const shown = list.length > NAMED ? list.slice(0, NAMED - 1) : list;
  const rest = list.slice(shown.length);
  return {
    title,
    rows: [
      ...shown.map((i) => ({ label: i.name, values: value([i]) })),
      ...(rest.length
        ? [{ label: `${rest.length} more`, values: value(rest) }]
        : []),
    ],
  };
};

/** The item that gained most and the one that dropped most, then what came and went, both lists together. */
export const moveFacts = (
  items: CompItem[],
  metric: CompMetric,
): MoveFact[] => {
  const [gain, drop, fresh, stopped] = FACTS;
  const movedBy = (list: CompItem[]): Change | null => {
    const by = list.reduce(
      (t, i) => t + valueOf(i.sums.now, metric) - valueOf(i.sums.prior, metric),
      0,
    );
    return by ? { text: signedAmount(by, metric), up: by > 0 } : null;
  };
  const most = (label: string, bucket: Bucket): MoveFact => {
    const [top] = bucketItems(items, bucket, metric);
    const change = top ? movedBy([top]) : null;
    return change
      ? {
          label,
          side: top.side,
          name: top.name,
          change,
          readout: itemReadout(top, metric),
        }
      : { label, name: "None", change };
  };
  const count = (
    label: string,
    bucket: Bucket,
    period: Period,
    when: string,
  ): MoveFact => {
    const list = bucketItems(items, bucket, metric);
    if (!list.length) return { label, name: "None", change: null };
    return {
      label,
      name: plural(list.length, "item"),
      change: movedBy(list),
      readout: namesReadout(
        `Sold only in the ${when} ${WEEKS} weeks`,
        list,
        period,
        metric,
      ),
    };
  };
  return [
    most(gain, "more"),
    most(drop, "less"),
    count(fresh, "new", "now", "last"),
    count(stopped, "stopped", "prior", "prior"),
  ];
};

/** The tallest column of these weeks, so both halves of the chart share a scale. */
export const tallest = (weeks: WeekSums[], metric: CompMetric) =>
  Math.max(
    ...weeks.flatMap((w) => SIDES.map((s) => valueOf(w.sums[s], metric))),
  );
