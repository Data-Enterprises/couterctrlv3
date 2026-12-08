// Hooks
import { useState, useMemo } from "react";
import { useCustomExport } from "./hooks";

// Utils
import { customSummary, datasetSummary, withAll } from "../../../../components-dev/export/utils";
import { rowsToCsv, downloadCsv } from "../../../../utils/csvExport";
import {
  buildLinesCsv,
  buildSignalsCsv,
  buildTransactionsCsv,
  DIMS,
  groupSignalByTransaction,
  LENS_LABEL,
  METRICS,
} from "../utils";

// Interfaces
import type { ExportMode } from "../../../../components-dev/export/interfaces";
import type { Dataset, Signal } from "../interfaces";
import type { TransactionListItem } from "../../../../interfaces";
import type { ExplorerLens } from "../../../../features/dev/devCashiersSlice";

// Components
import CustomBuilder from "../../../../components-dev/export/CustomBuilder";
import ExportGroup from "../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../components-dev/export/ExportWindow";
import PresetOption from "../../../../components-dev/export/PresetOption";

interface CashiersExportModalProps {
  onClose: () => void;
  scopeLabel: string;
  exception: string;
  dateRange: string;
  lens: ExplorerLens;
  /** The signal rows currently listed, after the text filter. */
  signals: Signal[];
  /** Every exception line in the loaded window. */
  exceptionRows: TransactionListItem[];
  /** sale_id -> total lines on that transaction, for basket position. */
  transactionLengths: Record<string, number>;
}

/** The Cashiers Export CSV modal, in Presets and Custom modes. Presets export the signals list, transactions or
 *  exception lines; Custom aggregates the exception lines (the only granular dataset, since signals and
 *  transactions are already roll-ups) by chosen group-by dimensions and metrics. */
const CashiersExportModal = ({
  onClose,
  scopeLabel,
  exception,
  dateRange,
  lens,
  signals,
  exceptionRows,
  transactionLengths,
}: CashiersExportModalProps) => {
  const [mode, setMode] = useState<ExportMode>("presets");
  const [selected, setSelected] = useState<Set<Dataset>>(new Set(["signals"]));
  const {
    groupBy,
    toggleGroupBy,
    metrics,
    toggleMetric,
    setMetricFn,
    aggRows,
    columns,
  } = useCustomExport(exceptionRows);

  const transactionCount = useMemo(
    () =>
      signals.reduce(
        (acc, s) =>
          acc + groupSignalByTransaction(s, transactionLengths).length,
        0,
      ),
    [signals, transactionLengths],
  );

  const toggleDataset = (d: Dataset) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(d) ? next.delete(d) : next.add(d);
      return next;
    });

  const fileStem = `cashiers_${exception.replace(/\s+/g, "-").toLowerCase()}`;

  const handlePresetDownload = () => {
    const sections: string[] = [];
    if (selected.has("signals"))
      sections.push(
        `${LENS_LABEL[lens]} Summary\n${buildSignalsCsv(signals, lens)}`,
      );
    if (selected.has("transactions"))
      sections.push(
        `Transactions\n${buildTransactionsCsv(signals, transactionLengths, lens)}`,
      );
    if (selected.has("lines"))
      sections.push(`Exception Lines\n${buildLinesCsv(exceptionRows)}`);
    if (!sections.length) return;
    downloadCsv(sections.join("\n\n"), `${fileStem}.csv`);
    onClose();
  };

  const handleCustomDownload = () => {
    if (!columns.length) return;
    const data = aggRows.map((r) => columns.map((c) => r[c.key] ?? ""));
    downloadCsv(
      rowsToCsv(
        columns.map((c) => c.label),
        data,
      ),
      `${fileStem}_custom.csv`,
    );
    onClose();
  };

  const choices: { key: Dataset; title: string; sub: string; rows: number }[] = [
    {
      key: "signals",
      title: `${LENS_LABEL[lens]} Summary`,
      sub: "As listed: totals, cashier spread and top item",
      rows: signals.length,
    },
    {
      key: "transactions",
      title: "Transactions",
      sub: "With basket position and time",
      rows: transactionCount,
    },
    {
      key: "lines",
      title: "Exception Lines",
      sub: "Every field behind the views above",
      rows: exceptionRows.length,
    },
  ];
  const keys = choices.map((c) => c.key);

  return (
    <ExportWindow
      subtitle={`${scopeLabel} | ${exception} | ${dateRange}`}
      onClose={onClose}
      mode={mode}
      onMode={setMode}
      summary={
        mode === "custom"
          ? customSummary(columns.length, aggRows.length)
          : datasetSummary(
              choices.filter((c) => selected.has(c.key)).map((c) => c.title),
            )
      }
      disabled={mode === "custom" ? columns.length === 0 : selected.size === 0}
      onDownload={mode === "custom" ? handleCustomDownload : handlePresetDownload}
    >
      {mode === "presets" ? (
        <ExportGroup
          title="Datasets"
          allOn={keys.every((k) => selected.has(k))}
          onAll={(on) => setSelected((prev) => withAll(prev, keys, on))}
        >
          {choices.map(({ key, title, sub, rows }) => (
            <PresetOption
              key={key}
              label={title}
              description={sub}
              note={`${rows.toLocaleString()} rows`}
              checked={selected.has(key)}
              onToggle={() => toggleDataset(key)}
            />
          ))}
        </ExportGroup>
      ) : (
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
        >
          <p className="text-[12.5px] text-brand_slate">
            Built from the {exceptionRows.length.toLocaleString()} exception lines
          </p>
        </CustomBuilder>
      )}
    </ExportWindow>
  );
};

export default CashiersExportModal;
