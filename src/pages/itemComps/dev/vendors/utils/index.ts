// Utils
import { SIDES } from "../../utils";
import { amount, fitAmount } from "../../utils/format";
import { plural } from "../../utils/lists";
import { combined, shareOf, suppliersOf, vsPrior } from "../../utils/vendors";
import { WEEKS } from "../../utils/weeks";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type {
  Change,
  Figure,
  PairRow,
  VendorKind,
  VendorSums,
} from "../../interfaces";

/** A vendor row: name and lists, sales as a bar and a figure, share, change, margin. */
export const VENDOR_COLS =
  "grid grid-cols-[minmax(152px,1.2fr)_minmax(0,1fr)_78px_48px_62px_52px] gap-2.5 items-center px-2";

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
  priorIn: boolean,
): PairRow<string>[] => {
  const total = combined(vendors).sales;
  const row = (
    key: string,
    label: string,
    sub: string,
    of: (sum: ReturnType<typeof combined>) => Change | null,
  ): PairRow<string> => {
    const value = (side: Side) => {
      const own = suppliersOf(vendors, side);
      return own.length ? of(combined(own)) : null;
    };
    return { key, label, sub, values: { A: value("A"), B: value("B") } };
  };
  const plain = (text: string): Change => ({ text, up: null });
  return [
    row("sales", "Sales", "all they sell", (s) =>
      plain(fitAmount(s.sales, "sales")),
    ),
    row("change", "Change", `vs prior ${WEEKS} weeks`, (s) =>
      priorIn ? (vsPrior(s.sales, s.prior) ?? null) : null,
    ),
    row("share", "Share", "of all vendors", (s) =>
      total > 0 ? plain(shareOf(s.sales, total)) : null,
    ),
    row("margin", "Margin", "recorded cost", (s) =>
      plain(vendorMargin(s).text),
    ),
  ];
};

/** The rows to list, and the small vendors the last row stands for. The lists' own vendors always get a row; sales with no vendor go last. */
export const vendorRows = (
  vendors: VendorSums[],
  all: boolean,
): {
  shown: VendorSums[];
  rest: VendorSums[];
  unnamed: VendorSums | undefined;
} => {
  const named = vendors.filter((v) => v.kind !== "none");
  const small = all
    ? []
    : named.filter((v, i) => i >= TOP_VENDORS && !v.lists.length);
  const rest = small.length > 1 ? small : [];
  return {
    shown: named.filter((v) => !rest.includes(v)),
    rest,
    unnamed: vendors.find((v) => v.kind === "none"),
  };
};

/** The three figures: what direct vendors sold, then how many of them supply each list and the biggest. */
export const vendorFigures = (
  vendors: VendorSums[],
  names: Record<Side, string>,
): Figure[] => {
  const of = (kind: VendorKind) =>
    combined(vendors.filter((v) => v.kind === kind)).sales;
  const left = [
    of("warehouse") && `warehouse ${amount(of("warehouse"), "sales")}`,
    of("none") && `no-vendor ${amount(of("none"), "sales")}`,
  ].filter(Boolean);
  return [
    {
      key: "direct",
      label: "Direct-delivery sales",
      value: amount(of("direct"), "sales"),
      sub: left.length
        ? `${left.join(" and ")} not counted`
        : "Every vendor here delivers direct",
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

/** A vendor's margin on the sales that have a usable cost, and what to know about it. */
export const vendorMargin = ({
  sales,
  costed,
  cogs,
}: Pick<VendorSums, "sales" | "costed" | "cogs">): {
  text: string;
  tip: string;
} => {
  if (costed <= 0) return { text: "—", tip: "No usable cost recorded" };
  const costless = Math.round((1 - costed / sales) * 100);
  return {
    text: `${(((costed - cogs) / costed) * 100).toFixed(1)}%`,
    tip: `On recorded cost, before vendor funding${costless > 0 ? ` | No usable cost on ${costless}% of sales` : ""}`,
  };
};
