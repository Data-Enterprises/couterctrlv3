// Hooks
import { useState } from "react";
import { useToast } from "../../../../../../components/toasts/hooks/useToast";
import { useSalesCtx } from "../../../hooks";
import { useWeekItems } from "../../hooks/useWeekItems";
import { useCustomExport } from ".";

// API
import {
  getFinancials,
  type FinancialsResponse,
} from "../../../../../../api/financials";

// Utils
import {
  customSummary,
  datasetSummary,
  withAll,
} from "../../../../../../components-dev/export/utils";
import { rowsToCsv, downloadCsv } from "../../../../../../utils/csvExport";
import { sellsByWeight } from "../../summary/utils/recapDays";
import { dayLabel } from "../../summary/utils/recapFormat";
import { mergeItems } from "../../summary/utils/recapItemRows";
import { recapCsv } from "../utils/recapCsv";
import { fileDateLabel } from "../../utils/files";
import { MAX_EXPORT_DAYS, datesBetween } from "../utils/recapRange";
import {
  buildFinancialsCsv,
  buildSubDeptCsv,
  buildHourlyCsv,
  buildSummaryCsv,
  buildDeptDayGridCsv,
  buildItemsCsv,
  DATED_PRESETS,
  WEEK_PRESETS,
} from "../utils/index";

// Interfaces
import type { ExportMode } from "../../../../../../components-dev/export/interfaces";
import type {
  ExportDataset,
  ItemSev,
  SalesExportProps,
  SalesPreset,
} from "../interfaces/index";

/**
 * The Sales export pop-up's state: the presets (financials with their dates
 * and stores, items sold over chosen days, sub department items by severity)
 * and the custom builder, the financials read when the search's rows don't
 * cover the asked range, and both downloads.
 */
export const useSalesExport = ({
  onClose,
  storeName,
  dateLabel,
  days,
  storeId,
  storeNumber,
  startDate,
  endDate,
  group,
  stores,
}: SalesExportProps) => {
  const {
    rawSubs,
    rawLWSubs,
    rawLYSubs,
    rawHourly,
    rawLWHourly,
    rawLYHourly,
    exportSubDeptItems: subDeptItems,
    exportSubDeptName: subDeptName,
    // The day picked in the day cards, if any: Items Sold starts on it.
    selectedDate,
    financials: searchedRows,
    financialsWindow,
    financialsTruncated,
    financialsLoading,
    url,
    token,
  } = useSalesCtx();
  const hasItems = !!subDeptItems && subDeptItems.length > 0;
  const toast = useToast();
  const loadRecapWeek = useWeekItems(storeId, storeNumber);

  // ── Preset state — no default selections ──
  const [mode, setMode] = useState<ExportMode>("presets");
  const [selected, setSelected] = useState<Set<ExportDataset>>(new Set());
  const [itemSevs, setItemSevs] = useState<Set<ItemSev>>(new Set());
  // Defaults to the store being looked at, even when a group was searched:
  // this popup is about one store, and the wider answer should be asked for
  // rather than assumed.
  const [fetching, setFetching] = useState(false);
  // Its own dates, defaulting to the week on screen. Financials is the only
  // one that can answer for a range the page is not showing, and a month of
  // records is the usual ask.
  // Items Sold's dates: one day or a range. Starts on the day picked in the
  // day cards, as Summary's item grid shows it, else the week.
  const [itemsFrom, setItemsFrom] = useState(selectedDate ?? startDate);
  const [itemsTo, setItemsTo] = useState(selectedDate ?? endDate);
  const itemsDates = datesBetween(itemsFrom, itemsTo);
  const itemsTooLong = itemsDates.length > MAX_EXPORT_DAYS;
  const [finFrom, setFinFrom] = useState(startDate);
  const [finTo, setFinTo] = useState(endDate);
  // Starts on the store being looked at. A whole group's records should be
  // asked for rather than arrive by default.
  const [finStores, setFinStores] = useState<Set<number>>(
    () => new Set([storeId]),
  );

  /** Narrowing by store needs a group to fetch and more than one store in it. */
  const canFilterStores = !!group && !!stores && stores.length > 1;
  const finTicked = [...finStores];

  // The grades only filter: they never tick or untick Sub Dept Items.
  const toggleItemSev = (sev: ItemSev) =>
    setItemSevs((prev) => withAll(prev, [sev], !prev.has(sev)));

  // Ticking Sub Dept Items starts on every grade unless some are picked.
  const togglePreset = (id: ExportDataset) => {
    const ticking = !selected.has(id);
    if (id === "items" && ticking && itemSevs.size === 0)
      setItemSevs(new Set(["critical", "watch", "healthy"]));
    setSelected((prev) => withAll(prev, [id], ticking));
  };

  // Lives here, not in Custom mode, so its picks survive a switch to Presets
  // and back.
  const {
    source,
    switchSource,
    dims,
    mDefs,
    groupBy,
    toggleGroupBy,
    metrics,
    toggleMetric,
    setMetricFn,
    aggRows,
    columns,
  } = useCustomExport({
    rawSubs,
    rawLWSubs,
    rawLYSubs,
    rawHourly,
    rawLWHourly,
    rawLYHourly,
  });

  /**
   * Fetch the financials rows, or null if the call failed.
   *
   * The only part of an export that can fail — the other presets are built
   * from data already on the page.
   */
  /**
   * The rows the search already brought back, when they answer the question
   * being asked. Null when the dates have been moved off the searched week,
   * which is the one case this has to go and ask.
   */
  const searchedAnswers =
    financialsWindow &&
    financialsWindow.start === finFrom &&
    financialsWindow.end === finTo;

  const fetchFinancials = async (): Promise<FinancialsResponse | null> => {
    if (searchedAnswers) {
      return {
        error: 0,
        success: true,
        record_count: searchedRows.length,
        truncated: financialsTruncated,
        maxRows: 0,
        storeids: [],
        data: searchedRows.filter((r) => finStores.has(r.storeid)),
      };
    }
    // The endpoint takes one store OR one group, never an arbitrary set. So a
    // subset is fetched at group scope and cut down here: one call either way,
    // where asking per store would be a call each.
    const asGroup = finTicked.length !== 1 && canFilterStores;
    try {
      const resp = await getFinancials(
        url,
        token,
        finFrom,
        finTo,
        asGroup ? group!.id : (finTicked[0] ?? storeId),
        asGroup ? 1 : 0,
      );
      const j: FinancialsResponse = resp.data;
      if (j.error !== 0) {
        toast.error(j.msg || "Could not read the financials");
        return null;
      }
      return asGroup
        ? { ...j, data: j.data.filter((r) => finStores.has(r.storeid)) }
        : j;
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not read the financials",
      );
      return null;
    }
  };

  // ── Preset download ──
  const handlePresetDownload = async () => {
    const sections: string[] = [];
    if (selected.has("summary"))
      sections.push(`Weekly Summary\n${buildSummaryCsv(days)}`);
    if (selected.has("subdept"))
      sections.push(
        `Sub Department\n${buildSubDeptCsv(rawSubs, rawLWSubs, rawLYSubs)}`,
      );
    if (selected.has("deptgrid"))
      sections.push(
        `Sub Dept by Day — This Week\n${buildDeptDayGridCsv(rawSubs, days)}`,
      );
    if (selected.has("hourly"))
      sections.push(
        `Hourly Breakdown\n${buildHourlyCsv(rawHourly, rawLWHourly, rawLYHourly)}`,
      );
    if (selected.has("items") && subDeptItems && itemSevs.size > 0) {
      const label = subDeptName ? `Items — ${subDeptName}` : "Sub Dept Items";
      sections.push(`${label}\n${buildItemsCsv(subDeptItems, itemSevs)}`);
    }
    // Items Sold is Summary's item grid as a file: one row per UPC with its
    // totals over one date or a range (the From and To under the preset),
    // before any search or filter. It takes the days Summary already read
    // from the cache and reads only the rest, a day at a time. A day that
    // fails is left out rather than losing the file, and the warning names
    // it.
    if (selected.has("dailyrecap")) {
      setFetching(true);
      const recapDates = itemsDates;
      const week = await loadRecapWeek(recapDates);
      setFetching(false);
      const missing = week.filter((d) => d.failed).map((d) => d.date);
      const rows = mergeItems(
        week.map((d) => d.items),
        [],
      );
      // No title row: the file opens on its column headings, so it sorts and
      // filters in a spreadsheet as it stands.
      sections.push(
        recapCsv(
          rows,
          sellsByWeight(rawSubs) || rows.some((r) => r.pounds > 0),
        ),
      );
      if (missing.length) {
        toast.warn(
          `Items Sold is missing ${missing.map(dayLabel).join(", ")}: those days could not be read`,
        );
      }
    }
    // Last, and the only one that goes to the network. A failure here must
    // not lose the sections already built, so a null answer simply leaves
    // Financials out of a file that still carries everything else.
    if (selected.has("financials")) {
      setFetching(true);
      const fin = await fetchFinancials();
      setFetching(false);
      if (fin) {
        const scopeLabel =
          finTicked.length === 1 ? storeName : `${finTicked.length} stores`;
        // The caveat belongs IN the file. Somebody opens this a week later
        // with no idea a cap was involved, and a short CSV looks exactly like
        // a complete one.
        const note = fin.truncated
          ? " — INCOMPLETE: the row cap bit, narrow the dates or pick fewer stores"
          : "";
        sections.push(
          `Financials — ${scopeLabel}, ${finFrom} to ${finTo}${note}\n${buildFinancialsCsv(fin.data)}`,
        );
        if (fin.truncated) {
          toast.warn("Financials hit the row cap — the file is incomplete");
        }
        if (fin.data.length === 0) {
          toast.warn("No financials rows for those stores and dates");
        }
      }
    }

    if (!sections.length) return;
    const safeName = storeName.replace(/[^a-z0-9]/gi, "_");
    // With Items Sold ticked the file is named for its date or range, which
    // need not be the week's.
    const fileDates =
      selected.has("dailyrecap") && itemsDates.length
        ? fileDateLabel(itemsDates[0], itemsDates[itemsDates.length - 1])
        : dateLabel;
    downloadCsv(sections.join("\n\n"), `${safeName}_${fileDates}.csv`);
    onClose();
  };

  // ── Custom download ──
  const handleCustomDownload = () => {
    if (!columns.length || !aggRows.length) return;
    const headers = columns.map((c) => c.label);
    const rows = aggRows.map((r) => columns.map((c) => r[c.key] ?? ""));
    const safeName = storeName.replace(/[^a-z0-9]/gi, "_");
    downloadCsv(
      rowsToCsv(headers, rows),
      `${safeName}_custom_${dateLabel}.csv`,
    );
    onClose();
  };

  const itemsPreset: SalesPreset = {
    id: "items",
    label: "Sub Dept Items",
    description: `${subDeptName ? `${subDeptName} | ` : ""}Product-level items with severity grading (TY / LW / LY)`,
  };
  const presetGroups = [
    {
      title: "This week",
      presets: hasItems ? [...WEEK_PRESETS, itemsPreset] : WEEK_PRESETS,
    },
    { title: "Any dates", presets: DATED_PRESETS },
  ];
  // What will be in the file: Sub Dept Items with no grade left is not.
  const chosen = presetGroups
    .flatMap((g) => g.presets)
    .filter(
      (p) => selected.has(p.id) && (p.id !== "items" || itemSevs.size > 0),
    );

  // What a ticked dataset still needs. Financials with no store ticked would
  // fall back to the one store, which is not what an empty list means.
  const missing =
    selected.has("dailyrecap") && itemsDates.length === 0
      ? "Items Sold needs its dates"
      : selected.has("dailyrecap") && itemsTooLong
        ? `Items Sold takes ${MAX_EXPORT_DAYS} days or fewer`
        : selected.has("financials") &&
            canFilterStores &&
            finTicked.length === 0
          ? "Financials needs at least one store"
          : null;

  const financialsNote = financialsLoading
    ? "Reading the records for this search…"
    : searchedAnswers
      ? `${searchedRows.length.toLocaleString()} records in hand for this week${financialsTruncated ? " (capped)" : ""}`
      : "These dates are outside the search — they will be fetched on download.";

  return {
    mode,
    setMode,
    presetGroups,
    selected,
    togglePreset,
    itemSevs,
    toggleItemSev,
    fetching,
    itemsFrom,
    setItemsFrom,
    itemsTo,
    setItemsTo,
    finFrom,
    setFinFrom,
    finTo,
    setFinTo,
    finStores,
    setFinStores,
    canFilterStores,
    financialsNote,
    source,
    switchSource,
    dims,
    mDefs,
    groupBy,
    toggleGroupBy,
    metrics,
    toggleMetric,
    setMetricFn,
    aggRows,
    columns,
    summary:
      mode === "custom"
        ? customSummary(columns.length, aggRows.length)
        : (missing ?? datasetSummary(chosen.map((p) => p.label))),
    canDownload:
      mode === "custom"
        ? columns.length > 0 && aggRows.length > 0
        : chosen.length > 0 && !missing && !fetching,
    download: mode === "custom" ? handleCustomDownload : handlePresetDownload,
  };
};
