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
import { deptLabel, suggestedAction } from "../../utils/figures";
import {
  buildActionsCsv,
  buildNotSellingCsv,
  buildProductionCsv,
  buildRollupCsv,
  buildSheetCsv,
  buildStoreOrderCsv,
  DIMS,
  DOW,
  METRICS,
} from "../../utils";
import { rowsNote } from "../utils";

// Interfaces
import type {
  ExportMode,
  MetricPick,
} from "../../../../../components-dev/export/interfaces";
import type { NotSellingItem } from "../../../../../interfaces";
import type {
  PresetId,
  SuggestedExportProps,
  SuggestedPreset,
} from "../interfaces";

/** The export's presets, its custom builder on the store's item rows, and both downloads. */
export const useSuggestedExport = ({
  onClose,
  items,
  sheetItems,
  groupRows,
  notSelling,
  storeLabel,
  departmentLabel,
  coverWindow,
  cycleDays,
}: SuggestedExportProps) => {
  const [mode, setMode] = useState<ExportMode>("presets");
  const [selected, setSelected] = useState<Set<PresetId>>(new Set(["storeOrder"]));

  const [groupBy, setGroupBy] = useState<Set<string>>(new Set());
  const [metrics, setMetrics] = useState<Map<string, MetricPick>>(
    new Map([
      ["suggested_weight", { fn: "sum", enabled: false }],
      ["demand_weight", { fn: "sum", enabled: false }],
      ["avg_daily_weight", { fn: "sum", enabled: false }],
      ["sold_weight_window", { fn: "sum", enabled: false }],
      ["shrink_multiplier", { fn: "avg", enabled: false }],
      ["markdown_weight_window", { fn: "sum", enabled: false }],
      ...DOW.map(
        (_, i) =>
          [`dow_${i}`, { fn: "sum", enabled: false }] as [string, MetricPick],
      ),
      ["on_hand_weight", { fn: "sum", enabled: false }],
      // Averaged, not summed: adding days of cover across items produces a
      // number with no meaning at all.
      ["days_of_cover", { fn: "avg", enabled: false }],
    ]),
  );

  const togglePreset = (id: PresetId) =>
    setSelected((prev) => withAll(prev, [id], !prev.has(id)));

  const toggleAll = (ids: PresetId[], on: boolean) =>
    setSelected((prev) => withAll(prev, ids, on));

  const toggleGroupBy = (key: string) =>
    setGroupBy((prev) => withAll(prev, [key], !prev.has(key)));

  const toggleMetric = (key: string) =>
    setMetrics((prev) => {
      const n = new Map(prev);
      const c = n.get(key)!;
      n.set(key, { ...c, enabled: !c.enabled });
      return n;
    });

  const setMetricFn = (key: string, fn: AggFn) =>
    setMetrics((prev) => {
      const n = new Map(prev);
      const c = n.get(key)!;
      n.set(key, { ...c, fn });
      return n;
    });

  const flatRows = useMemo<AggRow[]>(
    () =>
      items.map((i) => {
        // `aggregateRows` walks flat keys, so the seven rates have to be
        // columns here rather than a nested object.
        const dow: Record<string, number> = {};
        for (let d = 0; d < 7; d++) {
          dow[`dow_${d}`] = i.dow_rates?.[String(d)] ?? 0;
        }
        return {
          ...i,
          ...dow,
          sub_department_description: deptLabel(i.sub_department_description),
        } as unknown as AggRow;
      }),
    [items],
  );

  const { aggRows, columns } = useMemo(() => {
    const activeDims = DIMS.filter((d) => groupBy.has(d.key));
    const activeMetrics = METRICS.map((m) => ({
      ...m,
      sel: metrics.get(m.key),
    }))
      .filter((m) => m.sel?.enabled)
      .map((m) => ({ key: m.key, fn: m.sel!.fn, label: m.label }));

    const agg = aggregateRows(
      flatRows,
      activeDims.map((d) => d.key),
      activeMetrics.map((m) => ({ key: m.key, fn: m.fn })),
    );

    const display = agg.map((row) => {
      const out: Record<string, string> = {};
      for (const d of activeDims) out[d.key] = String(row[d.key] ?? "");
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

  const safeName = `${storeLabel} ${departmentLabel ?? ""}`
    .trim()
    .replace(/[^a-z0-9]/gi, "_")
    .replace(/_+/g, "_");
  const windowLabel = coverWindow
    ? `${coverWindow.start} to ${coverWindow.end}`
    : "";

  /** The active store's departments. Item rows carry their own storeid, so the
   *  scope comes from the data rather than another prop. */
  const activeStoreId = items.length ? items[0].storeid : null;
  const storeDeptRows = groupRows.filter((r) => r.storeid === activeStoreId);

  const handlePresetDownload = () => {
    const sections: string[] = [];
    if (selected.has("storeOrder")) {
      sections.push(
        `Top to Order — ${storeLabel} — all departments${
          windowLabel ? ` — covers ${windowLabel}` : ""
        }\n${buildStoreOrderCsv(items)}`,
      );
    }
    if (selected.has("actions")) {
      sections.push(
        `Suggested Actions — ${storeLabel} — all departments${
          windowLabel ? ` — covers ${windowLabel}` : ""
        }
${buildActionsCsv(items, notSelling, cycleDays)}`,
      );
    }
    if (selected.has("sheet") && departmentLabel) {
      sections.push(
        `Order Sheet — ${storeLabel} — ${departmentLabel}${
          windowLabel ? ` — covers ${windowLabel}` : ""
        }\n${buildSheetCsv(sheetItems)}`,
      );
    }
    if (selected.has("production")) {
      sections.push(
        `Production — ${storeLabel} — average lb by weekday\n${buildProductionCsv(storeDeptRows)}`,
      );
    }
    if (selected.has("notSelling") && notSelling) {
      sections.push(
        `Not Selling — ${storeLabel} — recent ${notSelling.window.recent.days}d vs prior ${notSelling.window.prior.days}d\n${buildNotSellingCsv(notSelling)}`,
      );
    }
    if (selected.has("rollup")) {
      sections.push(
        `Store Rollup${windowLabel ? ` — covers ${windowLabel}` : ""}\n${buildRollupCsv(groupRows)}`,
      );
    }
    if (sections.length === 0) return;
    downloadCsv(sections.join("\n\n"), `${safeName}_order.csv`);
    onClose();
  };

  const handleCustomDownload = () => {
    if (!columns.length || !aggRows.length) return;
    downloadCsv(
      rowsToCsv(
        columns.map((c) => c.label),
        aggRows.map((r) => columns.map((c) => r[c.key] ?? "")),
      ),
      `${safeName}_custom.csv`,
    );
    onClose();
  };

  /** Quoted on the preset card. Built the same way the file is, so the number
   *  the card promises is the number of rows that come out. */
  const actionCount = useMemo(() => {
    const ns = new Map<string, NotSellingItem>();
    for (const r of notSelling?.items ?? []) ns.set(String(r.product_code), r);
    const recentDays = notSelling?.window.recent.days ?? 0;
    return items.filter(
      (i) =>
        suggestedAction(
          i,
          ns.get(String(i.product_code)),
          recentDays,
          cycleDays,
        ) !== null,
    ).length;
  }, [items, notSelling, cycleDays]);

  // Only offer what the current scope can actually fill. A preset that silently
  // exports a header and no rows is worse than one that is not there.
  const presetGroups: { title: string; presets: SuggestedPreset[] }[] = [
    {
      title: storeLabel,
      presets: [
        {
          id: "storeOrder",
          label: "Top to Order",
          description: "Every department's items, heaviest first",
          note: rowsNote(items.length),
        },
        {
          id: "actions",
          label: "Suggested Actions",
          description:
            "Items with something to do about them, worst first, each with its reasoning",
          note: rowsNote(actionCount),
        },
        ...(departmentLabel
          ? [
              {
                id: "sheet" as const,
                label: "Order Sheet",
                description: `${departmentLabel} as filtered on screen, with a totals row`,
                note: rowsNote(sheetItems.length),
              },
            ]
          : []),
        {
          id: "production",
          label: "Production",
          description: "Each department with the seven weekday rates",
          note: rowsNote(storeDeptRows.length),
        },
        ...(notSelling
          ? [
              {
                id: "notSelling" as const,
                label: "Not Selling",
                description:
                  "Dead, stopped and declining items, ranked by pounds lost",
                note: rowsNote(notSelling.items.length),
              },
            ]
          : []),
      ],
    },
    {
      title: "Every store",
      presets: [
        {
          id: "rollup",
          label: "Store Rollup",
          description: "The store and department rows behind the tree",
          note: rowsNote(groupRows.length),
        },
      ],
    },
  ];
  const chosen = presetGroups
    .flatMap((g) => g.presets)
    .filter((p) => selected.has(p.id));
  const custom = mode === "custom";

  return {
    mode,
    setMode,
    windowLabel,
    presetGroups,
    selected,
    togglePreset,
    toggleAll,
    groupBy,
    toggleGroupBy,
    metrics,
    toggleMetric,
    setMetricFn,
    aggRows,
    columns,
    summary: custom
      ? customSummary(columns.length, aggRows.length)
      : datasetSummary(chosen.map((p) => p.label)),
    canDownload: custom
      ? columns.length > 0 && aggRows.length > 0
      : chosen.length > 0,
    download: custom ? handleCustomDownload : handlePresetDownload,
  };
};
