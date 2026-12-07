// Hooks
import { useState, useMemo } from "react";

// Utils
import { customSummary } from "../../../../../components-dev/export/utils";
import {
  DIMS,
  METRICS,
  buildDetailsCsv,
  defaultMetrics,
  mapColumns,
} from "./utils";
import {
  fmtNum,
  rowsToCsv,
  downloadCsv,
  aggregateRows,
  type AggFn,
  type AggRow,
} from "../../../../../utils/csvExport";

// Interfaces
import type {
  ExportMode,
  MetricPick,
} from "../../../../../components-dev/export/interfaces";
import type { ActiveMetric } from "./interfaces";
import type {
  ReceiverDetailsItem,
  ReceiverDetailsTotals,
} from "../../../../../interfaces";

// Components
import CustomBuilder from "../../../../../components-dev/export/CustomBuilder";
import ExportGroup from "../../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../../components-dev/export/ExportWindow";
import PresetOption from "../../../../../components-dev/export/PresetOption";

interface ReceiversExportModalProps {
  onClose: () => void;
  vendorName: string;
  invoiceId: number;
  referenceNumber: string;
  details: ReceiverDetailsItem[];
  totals: ReceiverDetailsTotals | null;
}

/** The CSV export pop-up for one receiver's line items.
 *  Presets downloads the line items as they are; Custom groups them by chosen fields and metrics with a live preview. */
const ReceiversExportModal = ({
  onClose,
  vendorName,
  invoiceId,
  referenceNumber,
  details,
  totals,
}: ReceiversExportModalProps) => {
  const [mode, setMode] = useState<ExportMode>("presets");

  // Custom builder state — no default selections
  const [groupBy, setGroupBy] = useState<Set<string>>(new Set());
  const [metrics, setMetrics] =
    useState<Map<string, MetricPick>>(defaultMetrics);

  const toggleGroupBy = (key: string) =>
    setGroupBy((prev) => {
      const n = new Set(prev);
      n.has(key) ? n.delete(key) : n.add(key);
      return n;
    });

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
    () => details.map((d) => ({ ...d }) as unknown as AggRow),
    [details],
  );

  const { aggRows, columns } = useMemo(() => {
    const activeDims = DIMS.filter((d) => groupBy.has(d.key));
    const activeMetrics: ActiveMetric[] = METRICS.map((m) => ({
      ...m,
      sel: metrics.get(m.key),
    }))
      .filter((m) => m.sel?.enabled)
      .map((m) => ({ key: m.key, fn: m.sel!.fn, label: m.label }));

    const aggRows = aggregateRows(
      flatRows,
      activeDims.map((d) => d.key),
      activeMetrics.map((m) => ({ key: m.key, fn: m.fn })),
    );

    const display = aggRows.map((row) => {
      const out: Record<string, string> = {};
      for (const d of activeDims) out[d.key] = String(row[d.key] ?? "");
      for (const m of activeMetrics) {
        const colKey = `${m.fn}__${m.key}`;
        const val = Number(row[colKey]);
        out[colKey] = m.fn === "count" ? String(Math.round(val)) : fmtNum(val);
      }
      return out;
    });

    const columns = mapColumns(activeDims, activeMetrics);
    return { aggRows: display, columns };
  }, [flatRows, groupBy, metrics]);

  const handlePresetDownload = () => {
    const label = `${vendorName} — Invoice ${invoiceId} (Ref #${referenceNumber})`;
    const safeName = vendorName.replace(/[^a-z0-9]/gi, "_");
    downloadCsv(
      buildDetailsCsv(details, label, totals),
      `${safeName}_${invoiceId}.csv`,
    );
    onClose();
  };

  const handleCustomDownload = () => {
    if (!columns.length || !aggRows.length) return;
    const headers = columns.map((c) => c.label);
    const rows = aggRows.map((r) => columns.map((c) => r[c.key] ?? ""));
    const safeName = vendorName.replace(/[^a-z0-9]/gi, "_");
    downloadCsv(
      rowsToCsv(headers, rows),
      `${safeName}_${invoiceId}_custom.csv`,
    );
    onClose();
  };

  const custom = mode === "custom";
  const lineCount = `${details.length.toLocaleString()} ${details.length === 1 ? "row" : "rows"}`;

  return (
    <ExportWindow
      subtitle={`${vendorName} | Invoice ${invoiceId} | Ref #${referenceNumber}`}
      onClose={onClose}
      mode={mode}
      onMode={setMode}
      summary={
        custom
          ? customSummary(columns.length, aggRows.length)
          : details.length
            ? `Line Items, ${lineCount}`
            : "No line items to export"
      }
      disabled={custom ? !columns.length || !aggRows.length : !details.length}
      onDownload={custom ? handleCustomDownload : handlePresetDownload}
    >
      {custom ? (
        <CustomBuilder
          dims={DIMS}
          groupBy={groupBy}
          onGroupBy={toggleGroupBy}
          metrics={METRICS}
          picks={metrics}
          onMetric={toggleMetric}
          onMetricFn={setMetricFn}
          columns={columns}
          rows={aggRows}
        />
      ) : (
        <ExportGroup title="Data">
          {/* The one dataset there is, so it is always picked. */}
          <PresetOption
            radio
            checked
            onToggle={() => {}}
            label="Line Items"
            description={
              totals
                ? `With a totals row | Cases ${totals.cases} | Units ${totals.units}`
                : "Every line on the receiver"
            }
            note={lineCount}
          />
        </ExportGroup>
      )}
    </ExportWindow>
  );
};

export default ReceiversExportModal;
