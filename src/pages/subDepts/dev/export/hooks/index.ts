// Hooks
import { useState, useMemo } from "react";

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
import { collectGradedItems, type ItemSev } from "../../utils/gradedItems";
import {
  fmtDate,
  netSales,
  itemCogs,
  buildItemsCsv,
  buildItemsVsLyCsv,
  buildCostCsv,
  buildNoCostCsv,
  buildAllDeptsCsv,
  buildUpcListCsv,
  ITEM_DIMS,
  ITEM_METRICS,
  METRIC_LABEL,
  GRADE_SEED,
  isGraded,
} from "../utils";

// Interfaces
import type {
  ExportMode,
  MetricPick,
} from "../../../../../components-dev/export/interfaces";
import type {
  CustomSource,
  ExportPreset,
  GradedPreset,
  MarginPerfExportModalProps,
  MarginPreset,
} from "../interfaces";

/**
 * The export pop-up's state: the presets and their severity picks, the custom
 * builder (source, departments, group-by, metrics, aggregated for the
 * preview), and both downloads. Nothing is selected to begin with.
 */
export const useMarginPerfExport = ({
  onClose,
  storeName,
  subDeptName,
  dateRange,
  tyMargins,
  lyMargins,
  threshold,
  subDepts,
  grades,
  gradingMetric,
  loadingGrades,
}: MarginPerfExportModalProps) => {
  // Nothing is ticked to begin with.
  const [mode, setMode] = useState<ExportMode>("presets");
  const [selected, setSelected] = useState<Set<ExportPreset>>(new Set());
  /** Each graded preset's own grades. They only filter, and never tick or
   *  untick their preset. */
  const [gradePicks, setGradePicks] = useState<
    Record<GradedPreset, Set<ItemSev>>
  >({
    items_vs_ly: new Set(GRADE_SEED.items_vs_ly),
    all_depts: new Set(GRADE_SEED.all_depts),
    upc_list: new Set(GRADE_SEED.upc_list),
  });
  /**
   * Which departments the two store-wide datasets cover. Empty means all — an
   * untouched filter must never silently empty an export.
   *
   * One selection shared by both, not one each: they emit the same item set and
   * differ only in how many columns survive, so two independent department
   * pickers would be two ways to describe one thing.
   */
  const [deptPick, setDeptPick] = useState<string[]>([]);
  const [source, setSource] = useState<CustomSource>("ty");
  const [groupBy, setGroupBy] = useState<Set<string>>(new Set());
  const [metrics, setMetrics] = useState<Map<string, MetricPick>>(
    new Map([
      ["net_sales_calc", { fn: "sum", enabled: false }],
      ["qty", { fn: "sum", enabled: false }],
      ["cogs_calc", { fn: "sum", enabled: false }],
      ["total_tax", { fn: "sum", enabled: false }],
    ]),
  );

  const switchSource = (s: CustomSource) => {
    setSource(s);
    setGroupBy(new Set());
    setMetrics(
      new Map([
        ["net_sales_calc", { fn: "sum", enabled: false }],
        ["qty", { fn: "sum", enabled: false }],
        ["cogs_calc", { fn: "sum", enabled: false }],
        ["total_tax", { fn: "sum", enabled: false }],
      ]),
    );
  };

  const toggleGroupBy = (key: string) => {
    setGroupBy((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const toggleMetric = (key: string) => {
    setMetrics((prev) => {
      const next = new Map(prev);
      const cur = next.get(key)!;
      next.set(key, { ...cur, enabled: !cur.enabled });
      return next;
    });
  };

  const toggleGrade = (id: GradedPreset, grade: ItemSev) =>
    setGradePicks((prev) => ({
      ...prev,
      [id]: withAll(prev[id], [grade], !prev[id].has(grade)),
    }));

  const gradedCount = subDepts.filter((s) => grades[s.key]).length;

  const setMetricFn = (key: string, fn: AggFn) => {
    setMetrics((prev) => {
      const next = new Map(prev);
      const cur = next.get(key)!;
      next.set(key, { ...cur, fn });
      return next;
    });
  };

  // Flatten margins into AggRow, computing derived fields
  const flatRows = useMemo<AggRow[]>(() => {
    const src = source === "ty" ? tyMargins : lyMargins;
    return src.map(
      (m) =>
        ({
          ...m,
          sale_date: m.sale_date.split("T")[0],
          net_sales_calc: netSales(m),
          cogs_calc: itemCogs(m),
        }) as AggRow,
    );
  }, [source, tyMargins, lyMargins]);

  const { aggRows, columns } = useMemo(() => {
    const activeDims = ITEM_DIMS.filter((d) => groupBy.has(d.key));
    const activeMetrics = ITEM_METRICS.map((m) => ({
      ...m,
      sel: metrics.get(m.key),
    }))
      .filter((m) => m.sel?.enabled)
      .map((m) => ({ key: m.key, fn: m.sel!.fn, label: m.label }));

    const rows = aggregateRows(
      flatRows,
      activeDims.map((d) => d.key),
      activeMetrics.map((m) => ({ key: m.key, fn: m.fn })),
    );

    const display = rows.map((row) => {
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

    const cols: { key: string; label: string }[] = [
      ...activeDims.map((d) => ({ key: d.key, label: d.label })),
      ...activeMetrics.map((m) => ({
        key: `${m.fn}__${m.key}`,
        label: `${m.fn.charAt(0).toUpperCase() + m.fn.slice(1)} ${m.label}`,
      })),
    ];

    return { aggRows: display, columns: cols };
  }, [flatRows, groupBy, metrics]);

  const presetGroups: {
    title: string;
    presets: MarginPreset[];
    /** Covered by the department picker. */
    byDept?: boolean;
  }[] = [
    {
      title: subDeptName,
      presets: [
        {
          id: "items",
          label: "Items Report",
          description: "TY net sales, qty, COGS and margin %",
          note: "Per item",
        },
        {
          id: "cost",
          label: "Cost Analysis",
          description: "Cost, net cost, case size and COGS breakdown",
          note: "Per item",
        },
        {
          id: "nocost",
          label: "No Cost Items",
          description: "Items flagged for missing cost data",
          note: "Per item",
        },
        {
          id: "items_vs_ly",
          label: "Items vs Last Year",
          description: "Side-by-side TY vs LY with margin pts Δ",
          note: "Per item",
        },
      ],
    },
    {
      title: "Whole store",
      byDept: true,
      presets: [
        {
          id: "all_depts",
          label: "Graded Items, All Departments",
          description: `Every graded UPC with its department and severity, graded on ${METRIC_LABEL[gradingMetric]} at a ${threshold} threshold as the items list is`,
          note: "Per item",
        },
        {
          id: "upc_list",
          label: "UPC List",
          description: "Just the UPCs, ready to load into another page",
          note: "Per UPC",
        },
      ],
    },
  ];
  // What will be in the file: a graded dataset with no grade left is not.
  const chosen = presetGroups
    .flatMap((g) => g.presets)
    .filter(
      (p) =>
        selected.has(p.id) && (!isGraded(p.id) || gradePicks[p.id].size > 0),
    );

  // Ticking a graded dataset starts its grades only when none are chosen, and
  // unticking never clears them, so a pick survives toggling it off and on.
  const togglePreset = (id: ExportPreset) => {
    const ticking = !selected.has(id);
    if (ticking && isGraded(id) && gradePicks[id].size === 0)
      setGradePicks((prev) => ({ ...prev, [id]: new Set(GRADE_SEED[id]) }));
    setSelected((prev) => withAll(prev, [id], ticking));
  };

  const safeName = (storeName + "_" + subDeptName).replace(/[^a-z0-9]/gi, "_");

  const handlePresetDownload = () => {
    const sections: string[] = [];
    if (selected.has("items"))
      sections.push(`Items Report\n${buildItemsCsv(tyMargins)}`);
    if (selected.has("cost"))
      sections.push(`Cost Analysis\n${buildCostCsv(tyMargins)}`);
    if (selected.has("nocost"))
      sections.push(`No Cost Items\n${buildNoCostCsv(tyMargins)}`);
    if (selected.has("items_vs_ly") && gradePicks.items_vs_ly.size > 0) {
      sections.push(
        `Items vs Last Year\n${buildItemsVsLyCsv(tyMargins, lyMargins, threshold, gradePicks.items_vs_ly)}`,
      );
    }
    // Narrowing the department list before the collector runs keeps the filter
    // out of the grading logic entirely — it decides scope, not severity.
    const pickedDepts =
      deptPick.length === 0
        ? subDepts
        : subDepts.filter((d) => deptPick.includes(d.key));

    if (selected.has("all_depts") && gradePicks.all_depts.size > 0) {
      const items = collectGradedItems(
        pickedDepts,
        grades,
        threshold,
        gradingMetric,
        gradePicks.all_depts,
      );
      sections.push(
        `Graded Items — All Departments\n${buildAllDeptsCsv(items, gradingMetric)}`,
      );
    }
    if (selected.has("upc_list") && gradePicks.upc_list.size > 0) {
      const items = collectGradedItems(
        pickedDepts,
        grades,
        threshold,
        gradingMetric,
        gradePicks.upc_list,
      );
      // No section title on this one. It is the only preset written to be read
      // back in - by UPC List, Item Actions and Forecasting - and its single
      // `UPC` column header already names it. A title above that header is a
      // second header: the paste box drops it (digits only), but a spreadsheet
      // shows two heading rows and the file stops looking like a list of UPCs.
      sections.push(buildUpcListCsv(items));
    }
    if (!sections.length) return;
    // The store-wide presets aren't about the open department, so a file made
    // only of those shouldn't be named after it.
    const storeWide = new Set<ExportPreset>(["all_depts", "upc_list"]);
    const scopeName = [...selected].every((p) => storeWide.has(p))
      ? storeName.replace(/[^a-z0-9]/gi, "_")
      : safeName;
    downloadCsv(
      sections.join("\n\n"),
      `${scopeName}_${dateRange.replace(/\s/g, "")}.csv`,
    );
    onClose();
  };

  const handleCustomDownload = () => {
    if (!columns.length || !aggRows.length) return;
    const headers = columns.map((c) => c.label);
    const rows = aggRows.map((r) => columns.map((c) => r[c.key] ?? ""));
    downloadCsv(
      rowsToCsv(headers, rows),
      `${safeName}_custom_${dateRange.replace(/\s/g, "")}.csv`,
    );
    onClose();
  };

  return {
    mode,
    setMode,
    presetGroups,
    selected,
    togglePreset,
    gradePicks,
    toggleGrade,
    deptPick,
    setDeptPick,
    gradesReady: loadingGrades
      ? `still grading, ${gradedCount} of ${subDepts.length} ready`
      : `${gradedCount} of ${subDepts.length} graded`,
    source,
    switchSource,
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
        : datasetSummary(chosen.map((p) => p.label)),
    canDownload:
      mode === "custom"
        ? columns.length > 0 && aggRows.length > 0
        : chosen.length > 0,
    download: mode === "custom" ? handleCustomDownload : handlePresetDownload,
  };
};
