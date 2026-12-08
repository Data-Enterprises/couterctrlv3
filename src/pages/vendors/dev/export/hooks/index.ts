// Hooks
import { useMemo, useState } from "react";

// Utils
import {
  customSummary,
  datasetSummary,
  withAll,
} from "../../../../../components-dev/export/utils";
import {
  fmtNum,
  rowsToCsv,
  downloadCsv,
  aggregateRows,
  type AggFn,
  type AggRow,
} from "../../../../../utils/csvExport";
import { isoOf } from "../../../../../utils/grading";
import { fmtDayLabel } from "../../../../../utils/dateLabels";
import { collectGradedItems } from "../../utils/vendorGradedItems";
import {
  netSales,
  itemCogs,
  buildVendorsCsv,
  buildItemsCsv,
  buildItemsGradedCsv,
  buildAllVendorsCsv,
  buildUpcListCsv,
  narrowToDays,
  GRADE_SEED,
  isGraded,
  ITEM_DIMS,
  ITEM_METRICS,
  freshMetrics,
  fmtDate,
} from "../utils";

// Interfaces
import type { ItemGradingMetric } from "../../../../../utils/itemMargins";
import type { Severity } from "../../../../../utils/severity";
import type { ExportMode } from "../../../../../components-dev/export/interfaces";
import type {
  CustomSource,
  ExportPreset,
  GradedPreset,
  VendorExportProps,
  VendorPreset,
} from "../interfaces";

/**
 * Everything the Vendors export modal holds: its mode and days, the presets
 * and each graded dataset's severities, the vendor filter for the store-wide
 * pair, the custom group-bys and metrics, the preview, and the two downloads.
 */
export const useVendorExport = ({
  onClose,
  storeName,
  vendorName,
  dateRange,
  rows,
  vendorRaw,
  allRaw,
  metric,
  threshold,
  itemThreshold,
  weekDates,
  selectedDay,
}: VendorExportProps) => {
  const [mode, setMode] = useState<ExportMode>("presets");
  const [selected, setSelected] = useState<Set<ExportPreset>>(new Set());
  /** Each graded preset's own grades. They only filter, and never tick or
   *  untick their preset. */
  const [grades, setGrades] = useState<Record<GradedPreset, Set<Severity>>>({
    items_graded: new Set(),
    all_vendors: new Set(),
    upc_list: new Set(),
  });
  /**
   * Which vendors the two store-wide datasets cover. Empty means all — an
   * untouched filter must never silently empty an export.
   *
   * One selection shared by both, not one each: they emit the same item set and
   * differ only in how many columns survive.
   */
  const [vendorPick, setVendorPick] = useState<string[]>([]);
  const [source, setSource] = useState<CustomSource>("tw");
  const [groupBy, setGroupBy] = useState<Set<string>>(new Set());
  const [metrics, setMetrics] = useState(freshMetrics);
  const [exportDays, setExportDays] = useState<Set<string>>(
    () => new Set(selectedDay ? [selectedDay] : []),
  );

  const gradingMetric: ItemGradingMetric =
    metric === "margin" ? "margin" : "sales";

  /** Items narrowed to the chosen days — TW to those dates, LW/LY to the same
   *  dates shifted, exactly as the Items tab narrows them. */
  const scoped = useMemo(
    () => narrowToDays(vendorRaw, exportDays),
    [exportDays, vendorRaw],
  );
  // The day pills govern every dataset, so the all-vendors slice narrows the
  // same way — otherwise picking Tuesday would quietly export a whole week for
  // one preset and one day for the rest.
  const scopedAll = useMemo(
    () => narrowToDays(allRaw, exportDays),
    [exportDays, allRaw],
  );

  const hasItems = scoped.tw.length > 0;

  const toggleDay = (iso: string) =>
    setExportDays((prev) => {
      const next = new Set(prev);
      if (next.has(iso)) next.delete(iso);
      else next.add(iso);
      return next;
    });

  const orderedDays = weekDates.filter((d) => exportDays.has(d));
  const scopeLabel =
    orderedDays.length === 0
      ? `Week of ${dateRange}`
      : orderedDays.map(fmtDayLabel).join(", ");
  const scopeNote =
    orderedDays.length === 0
      ? "Every dataset below covers the whole week."
      : orderedDays.length === 1
        ? "Every dataset below covers this day only."
        : `Every dataset below covers these ${orderedDays.length} days.`;

  const toggleGroupBy = (key: string) =>
    setGroupBy((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const toggleMetric = (key: string) =>
    setMetrics((prev) => {
      const next = new Map(prev);
      const cur = next.get(key)!;
      next.set(key, { ...cur, enabled: !cur.enabled });
      return next;
    });

  const setMetricFn = (key: string, fn: AggFn) =>
    setMetrics((prev) => {
      const next = new Map(prev);
      next.set(key, { ...next.get(key)!, fn });
      return next;
    });

  const toggleGrade = (id: GradedPreset, grade: Severity) =>
    setGrades((prev) => ({
      ...prev,
      [id]: withAll(prev[id], [grade], !prev[id].has(grade)),
    }));

  const hasAllItems = scopedAll.tw.length > 0;

  const flatRows = useMemo<AggRow[]>(
    () =>
      scoped[source].map(
        (m) =>
          ({
            ...m,
            sale_date: isoOf(m.sale_date),
            net_sales_calc: netSales(m),
            cogs_calc: itemCogs(m),
          }) as AggRow,
      ),
    [source, scoped],
  );

  const { aggRows, columns } = useMemo(() => {
    const activeDims = ITEM_DIMS.filter((d) => groupBy.has(d.key));
    const activeMetrics = ITEM_METRICS.map((m) => ({
      ...m,
      sel: metrics.get(m.key),
    }))
      .filter((m) => m.sel?.enabled)
      .map((m) => ({ key: m.key, fn: m.sel!.fn, label: m.label }));

    const built = aggregateRows(
      flatRows,
      activeDims.map((d) => d.key),
      activeMetrics.map((m) => ({ key: m.key, fn: m.fn })),
    );

    const display = built.map((row) => {
      const out: Record<string, string> = {};
      for (const d of activeDims) {
        const raw = row[d.key];
        out[d.key] =
          d.key === "sale_date" ? fmtDate(String(raw)) : String(raw ?? "");
      }
      for (const m of activeMetrics) {
        const colKey = `${m.fn}__${m.key}`;
        const val = Number(row[colKey]);
        out[colKey] = m.fn === "count" ? String(Math.round(val)) : fmtNum(val);
      }
      return out;
    });

    const cols = [
      ...activeDims.map((d) => ({ key: d.key, label: d.label })),
      ...activeMetrics.map((m) => ({
        key: `${m.fn}__${m.key}`,
        label: `${m.fn.charAt(0).toUpperCase() + m.fn.slice(1)} ${m.label}`,
      })),
    ];

    return { aggRows: display, columns: cols };
  }, [flatRows, groupBy, metrics]);

  const basis = `${gradingMetric} at ${itemThreshold}%`;
  const noItems = "Nothing from this vendor in the selected days";
  const noneSold = "Nothing sold in the selected days";
  const presetGroups: {
    title: string;
    presets: VendorPreset[];
    /** Covered by the vendor picker. */
    byVendor?: boolean;
  }[] = [
    {
      title: "Every vendor",
      presets: [
        {
          id: "vendors",
          label: "Vendor Performance",
          description: orderedDays.length
            ? "Every vendor with sales in the selected days, graded against last week and last year"
            : "Graded, with last week and last year",
          note: orderedDays.length
            ? "Per vendor"
            : `${rows.length.toLocaleString()} rows`,
          disabled: rows.length === 0,
        },
      ],
    },
    {
      title: vendorName,
      presets: [
        {
          id: "items",
          label: "Items Report",
          description: hasItems ? "Net sales, qty, COGS and margin %" : noItems,
          note: "Per item",
          disabled: !hasItems,
        },
        {
          id: "items_graded",
          label: "Items Graded",
          description: hasItems
            ? `TY vs LW vs LY, graded on ${basis}`
            : noItems,
          note: "Per item",
          disabled: !hasItems,
        },
      ],
    },
    {
      title: "Whole store",
      byVendor: true,
      presets: [
        {
          id: "all_vendors",
          label: "Items Graded, All Vendors",
          description: hasAllItems
            ? `Every item tagged with its vendor, graded on ${basis}`
            : noneSold,
          note: "Per item",
          disabled: !hasAllItems,
        },
        {
          id: "upc_list",
          label: "UPC List",
          description: hasAllItems
            ? "Just the UPCs, ready to load into another page"
            : noneSold,
          note: "Per UPC",
          disabled: !hasAllItems,
        },
      ],
    },
  ];
  // What will be in the file: a graded dataset with no grade left is not.
  const chosen = presetGroups
    .flatMap((g) => g.presets)
    .filter(
      (p) => selected.has(p.id) && (!isGraded(p.id) || grades[p.id].size > 0),
    );

  const safeName = `${storeName}_${vendorName}`.replace(/[^a-z0-9]/gi, "_");
  const fileDate =
    orderedDays.length === 0
      ? dateRange.replace(/\s/g, "")
      : orderedDays.length === 1
        ? orderedDays[0]
        : `${orderedDays[0]}_to_${orderedDays[orderedDays.length - 1]}`;

  const handlePresetDownload = () => {
    const sections: string[] = [];
    const title = (name: string) => `${name} — ${scopeLabel}`;
    if (selected.has("vendors"))
      sections.push(
        `${title("Vendor Performance")}\n${buildVendorsCsv(rows, metric, threshold, exportDays)}`,
      );
    if (selected.has("items"))
      sections.push(`${title("Items Report")}\n${buildItemsCsv(scoped.tw)}`);
    if (selected.has("items_graded") && grades.items_graded.size > 0)
      sections.push(
        `${title("Items Graded")}\n${buildItemsGradedCsv(scoped, itemThreshold, gradingMetric, grades.items_graded)}`,
      );
    // Narrowing the vendor list before the collector runs keeps the filter out
    // of the grading logic entirely — it decides scope, not severity.
    const pickedVendors =
      vendorPick.length === 0
        ? rows
        : rows.filter((v) => vendorPick.includes(v.vendorId));

    if (selected.has("all_vendors") && grades.all_vendors.size > 0)
      sections.push(
        `${title("Items Graded — All Vendors")}\n${buildAllVendorsCsv(
          collectGradedItems(
            pickedVendors,
            scopedAll,
            itemThreshold,
            gradingMetric,
            grades.all_vendors,
          ),
        )}`,
      );
    // No section title on this one. It is the only preset written to be read
    // back in - by UPC List, Item Actions and Forecasting - and its single
    // `UPC` column header already names it. A title above that header is a
    // second header: the paste box drops it (digits only), but a spreadsheet
    // shows two heading rows and the file stops looking like a list of UPCs.
    if (selected.has("upc_list") && grades.upc_list.size > 0)
      sections.push(
        buildUpcListCsv(
          collectGradedItems(
            pickedVendors,
            scopedAll,
            itemThreshold,
            gradingMetric,
            grades.upc_list,
          ),
        ),
      );
    if (!sections.length) return;
    // The store-wide presets aren't about the open vendor, so a file made only
    // of those shouldn't be named after it.
    const storeWide = new Set<ExportPreset>(["all_vendors", "upc_list"]);
    const scopeName = [...selected].every((p) => storeWide.has(p))
      ? storeName.replace(/[^a-z0-9]/gi, "_")
      : safeName;
    downloadCsv(sections.join("\n\n"), `${scopeName}_${fileDate}.csv`);
    onClose();
  };

  const handleCustomDownload = () => {
    if (!columns.length || !aggRows.length) return;
    const headers = columns.map((c) => c.label);
    const out = aggRows.map((r) => columns.map((c) => r[c.key] ?? ""));
    downloadCsv(rowsToCsv(headers, out), `${safeName}_custom_${fileDate}.csv`);
    onClose();
  };

  // Ticking a graded dataset starts its grades only when none are chosen, and
  // unticking never clears them, so a pick survives toggling it off and on.
  const togglePreset = (id: ExportPreset) => {
    const ticking = !selected.has(id);
    if (ticking && isGraded(id) && grades[id].size === 0)
      setGrades((prev) => ({ ...prev, [id]: new Set(GRADE_SEED[id]) }));
    setSelected((prev) => withAll(prev, [id], ticking));
  };

  const switchSource = (s: CustomSource) => {
    setSource(s);
    setGroupBy(new Set());
    setMetrics(freshMetrics());
  };

  return {
    mode,
    setMode,
    selected,
    togglePreset,
    grades,
    toggleGrade,
    vendorPick,
    setVendorPick,
    source,
    switchSource,
    groupBy,
    toggleGroupBy,
    metrics,
    toggleMetric,
    setMetricFn,
    exportDays,
    setExportDays,
    toggleDay,
    scopeNote,
    presetGroups,
    aggRows,
    columns,
    summary:
      mode === "custom"
        ? customSummary(columns.length, aggRows.length)
        : datasetSummary(chosen.map((p) => p.label)),
    canDownload:
      mode === "custom"
        ? columns.length > 0 && aggRows.length > 0
        : chosen.length > 0,
    download: mode === "custom" ? handleCustomDownload : handlePresetDownload,
  };
};
