// Utils
import { SIDES } from "../../utils";
import { amount, fitAmount, NO_FUNDING } from "../../utils/format";
import { plural } from "../../utils/lists";
import { plain } from "../../utils/readouts";
import {
  combined,
  shareOf,
  suppliersOf,
  vendorMoves,
} from "../../utils/vendors";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type {
  Figure,
  LoadState,
  PairRow,
  VendorKind,
  VendorSums,
  VendorTotal,
  VendorTotals,
} from "../../interfaces";

/** A vendor row: name and lists, sales as a bar and a figure, share, margin. */
export const VENDOR_COLS =
  "grid grid-cols-[minmax(152px,1.2fr)_minmax(0,1fr)_80px_64px_64px] gap-2.5 items-center px-2";

/** The longest the two names can be together before they push the carousel's arrows off its bar. */
const TAB_LETTERS = 22;

/** Each list's slide: "Coke's", or "List A's" when the names are too long for the bar. */
export const slideNames = (
  names: Record<Side, string>,
): Record<Side, string> =>
  names.A.length + names.B.length > TAB_LETTERS
    ? { A: "List A's", B: "List B's" }
    : { A: `${names.A}'s`, B: `${names.B}'s` };

/** How many vendors are listed before the rest share a row. */
const TOP_VENDORS = 20;

/** Each list's vendors added together, against each other. A brand is often split across several local bottlers. */
export const supplierRows = (
  vendors: VendorSums[],
  prior: LoadState,
): PairRow<string>[] => {
  const all = combined(vendors);
  const row = (
    key: "sales" | "share" | "margin",
    label: string,
    sub: string,
    of: (sum: VendorTotals) => string | null,
  ): PairRow<string> => {
    const sums = (side: Side) => {
      const own = suppliersOf(vendors, side);
      return own.length ? combined(own) : null;
    };
    const value = (side: Side) => {
      const sum = sums(side);
      const text = sum && of(sum);
      return text === null ? null : plain(text);
    };
    const change = (side: Side) => {
      const sum = sums(side);
      return sum ? vendorMoves(sum, all, prior)[key] : undefined;
    };
    return {
      key,
      label,
      sub,
      values: { A: value("A"), B: value("B") },
      changes: { A: change("A"), B: change("B") },
    };
  };
  return [
    row("sales", "Sales", "all they sell", (s) => fitAmount(s.sales, "sales")),
    row("share", "Share", "of all vendors", (s) =>
      all.sales > 0 ? shareOf(s.sales, all.sales) : null,
    ),
    row("margin", "Margin", "recorded cost", (s) => vendorMargin(s).text),
  ];
};

/** Past the most listed, the small vendors that one row stands for, unless every one is asked for. The lists' own vendors always get a row. */
const smallOnes = (named: VendorSums[], all: boolean) => {
  const small = all
    ? []
    : named.filter((v, i) => i >= TOP_VENDORS && !v.lists.length);
  return small.length > 1 ? small : [];
};

/** The rows to list, for the vendors that sold in these weeks, and the small ones the last row stands for; sales with no vendor go last. Then, once the weeks before are in, the vendors that sold then and not since, biggest then first. */
export const vendorRows = (
  vendors: VendorSums[],
  all: boolean,
  prior: LoadState,
): {
  shown: VendorSums[];
  rest: VendorSums[];
  unnamed: VendorSums | undefined;
  stopped: VendorSums[];
  stoppedRest: VendorSums[];
} => {
  const selling = vendors.filter((v) => v.sales !== 0);
  const named = selling.filter((v) => v.kind !== "none");
  const rest = smallOnes(named, all);
  const ended =
    prior === "in"
      ? vendors
          .filter(
            (v) => v.kind !== "none" && v.sales === 0 && v.prior.sales !== 0,
          )
          .sort((a, b) => b.prior.sales - a.prior.sales)
      : [];
  const stoppedRest = smallOnes(ended, all);
  return {
    shown: named.filter((v) => !rest.includes(v)),
    rest,
    unnamed: selling.find((v) => v.kind === "none"),
    stopped: ended.filter((v) => !stoppedRest.includes(v)),
    stoppedRest,
  };
};

/** The three figures: what direct vendors sold and its change, then how many of them supply each list and the biggest. */
export const vendorFigures = (
  vendors: VendorSums[],
  names: Record<Side, string>,
  prior: LoadState,
): Figure[] => {
  const sum = (kind: VendorKind) =>
    combined(vendors.filter((v) => v.kind === kind));
  const of = (kind: VendorKind) => sum(kind).sales;
  const direct = sum("direct");
  const notCounted = [
    of("warehouse") && `warehouse ${amount(of("warehouse"), "sales")}`,
    of("none") && `no-vendor ${amount(of("none"), "sales")}`,
  ].filter(Boolean);
  return [
    {
      key: "direct",
      label: "Direct-delivery sales",
      value: amount(direct.sales, "sales"),
      change: vendorMoves(direct, direct, prior).sales,
      sub: [
        prior === "in" && `was ${amount(direct.prior.sales, "sales")}`,
        notCounted.length
          ? `${notCounted.join(" and ")} not counted`
          : "Every vendor here delivers direct",
      ]
        .filter(Boolean)
        .join(" | "),
    },
    ...SIDES.map((side): Figure => {
      // A vendor that has stopped is on the list's slide, not in its count.
      const own = suppliersOf(vendors, side).filter(
        (v) => v.kind === "direct" && v.sales !== 0,
      );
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

/** A vendor's margin on the sales that have a usable cost, and what to know about it. */
export const vendorMargin = ({
  sales,
  costed,
  cogs,
}: VendorTotal): {
  text: string;
  tip: string;
} => {
  if (costed <= 0) return { text: "—", tip: "No usable cost recorded" };
  const costless = Math.round((1 - costed / sales) * 100);
  return {
    text: `${(((costed - cogs) / costed) * 100).toFixed(1)}%`,
    tip: `On recorded cost | ${NO_FUNDING}${costless > 0 ? ` | No usable cost on ${costless}% of sales` : ""}`,
  };
};
