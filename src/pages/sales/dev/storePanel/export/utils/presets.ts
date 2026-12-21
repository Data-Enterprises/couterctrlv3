// API
import { FINANCIALS_READY } from "../../../../../../api/financials";

// Utils
import { pickRows, SLIDES } from "../../evoh/utils";
import { itemCount } from "../../evoh/utils/format";

// Interfaces
import type { EvohPick, EvohRow } from "../../evoh/interfaces";
import type {
  ExportDataset,
  ExportTabGroup,
  SalesPreset,
} from "../interfaces/index";

/** The lists built from the panel's own six reads, which have to be in first. */
export const PANEL_LISTS = new Set<ExportDataset>([
  "days",
  "subdept",
  "subdeptdays",
  "deptgrid",
  "hours",
  "hoursdays",
  "vs-subdept",
  "vs-hours",
]);

/** What each EVOH slide holds. */
const EVOH_ABOUT: Record<string, string> = {
  all: "Every item sold, with received, sold, count, cost and value",
  left: "Items with stock left, most value first",
  neg: "Items that sold more than came in",
  none: "Items sold with no receiver in the 14 days",
  cost: "Items valued at their average sold price",
};

/** The slide an EVOH option saves; null for the rest, and for the grid as it
 *  is filtered. */
export const evohPickOf = (id: ExportDataset) =>
  id.startsWith("evoh-") && id !== "evoh-shown" ? (id.slice(5) as EvohPick) : null;

/** What a list is called in a file's name and in messages. */
export const listName = (p: SalesPreset) => p.file ?? p.label;

/**
 * The window's options, a group for each tab. With a second store chosen the
 * lists that set the two side by side come first.
 */
export const exportGroups = (at: {
  storeName: string;
  /** The store picked in Compare, if any. */
  otherName: string | null;
  /** The search holds more than one store. */
  hasGroup: boolean;
  /** The open sub dept, once its items are in. */
  deptName: string | null;
  /** The EVOH rows, if the tab has read them: the options then say how many. */
  evoh: EvohRow[] | undefined;
  /** What the EVOH grid is filtered to, if it is. */
  evohShown: { scope: string; items: number } | null;
}): ExportTabGroup[] => {
  const { storeName, otherName, hasGroup, deptName, evoh, evohShown } = at;
  const vs = (label: string) => `${label} vs ${otherName}`;
  const groups: (ExportTabGroup | false)[] = [
    otherName !== null && {
      title: `${storeName} vs ${otherName}`,
      tab: null,
      presets: [
        {
          id: "vs-subdept",
          label: "Sub depts, both stores",
          file: vs("Sub depts"),
          description: "Each sub dept's sales at both, with the gap now, last week and last year",
        },
        {
          id: "vs-hours",
          label: "Hours, both stores",
          file: vs("Hours"),
          description: "Each hour's sales and transactions at both, with the gap",
        },
        {
          id: "vs-top200",
          label: "Top 200, both stores",
          file: vs("Top 200"),
          description: "Both lists joined, with each store's sales, share and amount for the week",
        },
      ],
    },
    {
      title: "Summary",
      tab: "dailyrecap",
      presets: [
        {
          id: "days",
          label: "Day by day",
          description: "Net sales vs LW and LY, tax, baskets, units, items and price mix",
        },
        {
          id: "exceptions",
          label: "Exceptions",
          description: "Voids, cancels, refunds, no sales and backups by day",
        },
        {
          id: "itemssold",
          label: "Items sold",
          description: "One row per UPC with its totals for one date or a range",
          note: "Pick dates",
        },
      ],
    },
    {
      title: "Sub depts",
      tab: "subdept",
      presets: [
        {
          id: "subdept",
          label: "Sub depts",
          description: "One row each: sales and units vs LW and LY, with the grade",
        },
        {
          id: "subdeptdays",
          label: "Sub depts every day",
          description: "A row per sub dept per day for this week, last week and last year",
        },
        {
          id: "deptgrid",
          label: "Sub dept by day grid",
          description: "Sub depts down the side, days across the top, with totals",
        },
        ...(deptName !== null
          ? [
              {
                id: "items" as const,
                label: `${deptName || "Sub dept"} items`,
                description: "The open sub dept's items vs LW and LY, with the grade",
              },
            ]
          : []),
      ],
    },
    hasGroup && {
      title: "Compare",
      tab: "comparison",
      presets: [
        {
          id: "stores",
          label: "Every store against this one",
          description: "Each store in the search, with its gap now, last week and last year",
        },
      ],
    },
    {
      title: "Hourly",
      tab: "hourly",
      presets: [
        {
          id: "hours",
          label: "Hours",
          description: "One row each: sales, units and transactions vs LW and LY, with the grade",
        },
        {
          id: "hoursdays",
          label: "Hours every day",
          description: "A row per hour per day, with basket size and average item price",
        },
      ],
    },
    {
      title: "Top 200",
      tab: "topitems",
      presets: [
        {
          id: "top200",
          label: "Top 200 items",
          description: "Rank, sales vs LW and LY, units, cost, margin and share sold on deal",
        },
        {
          id: "topshare",
          label: "Share by sub dept",
          file: "Top 200 share by sub dept",
          description: "Where the top 200's sales came from",
        },
      ],
    },
    {
      title: "EVOH",
      tab: "evoh",
      presets: [
        ...(evohShown
          ? [
              {
                id: "evoh-shown" as const,
                label: "What the grid is showing",
                file: `EVOH ${evohShown.scope}`,
                description: evohShown.scope,
                note: itemCount(evohShown.items),
              },
            ]
          : []),
        ...SLIDES.map(({ pick, label }) => ({
          id: `evoh-${pick}` as ExportDataset,
          label,
          file: `EVOH ${label}`,
          description: EVOH_ABOUT[pick],
          note: evoh && itemCount(pickRows(evoh, pick).length),
        })),
      ],
    },
    // Offered only once the router is deployed: see FINANCIALS_READY.
    FINANCIALS_READY && {
      title: "Financial records",
      tab: null,
      presets: [
        {
          id: "financials",
          label: "Financials",
          description:
            "Daily POS records by bin: qty, weight and sales, exactly as the register holds them",
          note: "Pick dates",
        },
      ],
    },
  ];
  return groups.filter((g): g is ExportTabGroup => g !== false);
};
