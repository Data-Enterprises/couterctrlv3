// Utils
import { fig, GRADE_NAME } from "../../utils/csv";
import { SHARE_BAND_PTS } from "../../utils/signals";

// Interfaces
import type { CtaTone } from "../../../../../components-dev/interfaces";
import type { LpMetric } from "../../../../../features/dev/devLossPreventionSlice";
import type { CsvTable, ShareBand, ShareRow, Signal } from "../../interfaces";

// Components
import { ArrowTrendingDownIcon, ArrowTrendingUpIcon, MinusIcon } from "@heroicons/react/16/solid";

/** The share list's columns: store, bar, share, change, worth. The same grid as Sales' share list. */
export const SHARE_COLS = "minmax(0,calc(142px + (100% - 226px - 142px) * 0.1)) minmax(0,1fr) 58px 62px 74px";

/** The bands in the order the list shows them: a larger share first, since that is the bad direction here. */
export const BAND_ORDER: ShareBand[] = ["larger", "steady", "smaller"];

/** Each band's name. */
export const BAND_LABEL: Record<ShareBand, string> = {
  larger: "Larger share",
  steady: "Steady",
  smaller: "Smaller share",
};

/** What each band means, for its hover text. */
export const BAND_WHY: Record<ShareBand, string> = {
  larger: `took more than ${SHARE_BAND_PTS} points more of the group's exceptions than usual`,
  steady: `within ${SHARE_BAND_PTS} points of its usual share`,
  smaller: `took more than ${SHARE_BAND_PTS} points less of the group's exceptions than usual`,
};

/** Each band's pill and bar: direction colours, with a larger share the bad way. */
export const BAND_TONE: Record<ShareBand, { pill: string; bar: string }> = {
  larger: { pill: "bg-delta_negative_bg text-delta_negative_text", bar: "bg-red-500" },
  steady: { pill: "bg-fill_track text-content", bar: "bg-brand_navy" },
  smaller: { pill: "bg-delta_positive_bg text-delta_positive_text", bar: "bg-emerald-500" },
};

/** The rail strip's colours by band. */
export const CTA_TONE: Record<ShareBand, CtaTone> = {
  larger: {
    border: "border-delta_negative_text/25",
    bg: "bg-delta_negative_bg",
    hoverBg: "hover:bg-delta_negative_text/10",
    text: "text-delta_negative_text",
  },
  steady: {
    border: "border-line_field",
    bg: "bg-fill_soft",
    hoverBg: "hover:bg-fill_muted",
    text: "text-content",
  },
  smaller: {
    border: "border-delta_positive_text/25",
    bg: "bg-delta_positive_bg",
    hoverBg: "hover:bg-delta_positive_text/10",
    text: "text-delta_positive_text",
  },
};

/** The rail strip's icon by band: which way the share moved. */
export const CTA_ICON: Record<ShareBand, typeof ArrowTrendingUpIcon> = {
  larger: ArrowTrendingUpIcon,
  steady: MinusIcon,
  smaller: ArrowTrendingDownIcon,
};

/** The bars' scale: the next ten percent above the largest share, at least ten. */
export const barCeiling = (rows: ShareRow[]): number =>
  Math.max(10, Math.ceil(Math.max(0, ...rows.flatMap((r) => [r.share, r.usualShare])) / 10) * 10);

/** A share's bar width on the scale, capped at full. */
export const widthOf = (pct: number, ceiling: number): string =>
  `${Math.min(100, Math.max(0, (pct / ceiling) * 100))}%`;

/** A change in points of the group, signed. */
export const pointsText = (n: number): string =>
  `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toFixed(1)} pts`;

/** The list's resting order: a larger share first, then steady, then smaller; the biggest move first within each. */
export const byBand = (rows: ShareRow[]): ShareRow[] =>
  [...rows].sort(
    (a, b) => BAND_ORDER.indexOf(a.band) - BAND_ORDER.indexOf(b.band) || Math.abs(b.change) - Math.abs(a.change),
  );

/**
 * Every store as a table: its grade and figures against its usual week, and its
 * share of the group against its usual share. A store with no usual week has no
 * share, since the shares leave it out.
 */
export const storesTable = (graded: Signal[], share: ShareRow[], metric: LpMetric): CsvTable => {
  const shareOf = new Map(share.map((r) => [r.key, r]));
  return {
    head: [
      "Store",
      "Grade",
      "Change vs usual %",
      "Graded on",
      "Amount",
      "Usual amount",
      "Qty",
      "Usual qty",
      "Transactions",
      "Usual transactions",
      "Share of group %",
      "Usual share %",
      "Share change pts",
    ],
    rows: graded.map((s) => {
      const own = shareOf.get(s.key);
      return [
        s.label,
        GRADE_NAME[s.grade],
        fig(s.pct),
        metric === "qty" ? "Qty" : "Amount",
        fig(s.totals.amount),
        fig(s.usual?.amount),
        fig(s.totals.qty),
        fig(s.usual?.qty),
        s.totals.trans,
        fig(s.usual?.trans),
        fig(own?.share),
        fig(own?.usualShare),
        fig(own?.change),
      ];
    }),
  };
};
