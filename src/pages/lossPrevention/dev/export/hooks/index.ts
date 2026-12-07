// Hooks
import { useMemo, useState } from "react";
import { useLossPreventionCtx } from "../../hooks";
import { useCustomExport } from "../../hooks/customExport";
import { useOpenStore } from "../../hooks/store";

// Utils
import { customSummary, datasetSummary, withAll } from "../../../../../components-dev/export/utils";
import { downloadCsv, escCsv, rowsToCsv } from "../../../../../utils/csvExport";
import { csvName, DISCLAIMER, flipped, itemsTable, scopeText } from "../../utils/csv";
import { customCsv } from "../../utils/customExport";
import { groupBySubject } from "../../utils/lines";
import { itemRows } from "../../utils/rows";
import { gradeRows, gradeTypeRows } from "../../utils/signals";
import { GRADE_CHIPS, gradedTable, LP_PRESETS, NAMES_CASHIERS, transactionsTable } from "../utils";

// Interfaces
import type { ExportMode } from "../../../../../components-dev/export/interfaces";
import type { LpSubject } from "../../../../../features/dev/devLossPreventionSlice";
import type { CsvTable, Grade } from "../../interfaces";
import type { LpExportList, TxScope } from "../interfaces";

/**
 * The open store's export: the presets (each tab's list, as the page has it)
 * and the custom grouping, both over the type and day the page is on. Opened
 * from Transactions, that preset starts on the tab's filters; from anywhere
 * else it starts on every transaction, since the tab rests on flagged only.
 */
export const useLPExport = (onClose: () => void) => {
  const { typeFilter, pickedDay, txFilters, storeTab, params } = useLossPreventionCtx();
  const { scopedWeek, scopedUsual, usual, metric, threshold, signal } = useOpenStore();
  const [mode, setMode] = useState<ExportMode>("presets");
  const [selected, setSelected] = useState<Set<LpExportList>>(new Set());
  const [txScope, setTxScope] = useState<TxScope>(storeTab === "transactions" ? "filtered" : "all");
  const [grades, setGrades] = useState<Set<Grade>>(new Set(GRADE_CHIPS.map((g) => g.id)));
  const custom = useCustomExport(scopedWeek);

  const tables = useMemo(() => {
    const graded = (subject: LpSubject) =>
      (subject === "type" ? gradeTypeRows : gradeRows)(
        groupBySubject(scopedWeek, subject),
        groupBySubject(scopedUsual, subject),
        metric,
        threshold,
      );
    const all = transactionsTable(scopedWeek, usual, null);
    const filtered = transactionsTable(scopedWeek, usual, txFilters);
    const byList: Record<LpExportList, CsvTable> = {
      types: gradedTable("type", graded("type"), metric),
      cashiers: gradedTable("cashier", graded("cashier").filter((c) => grades.has(c.grade)), metric),
      lanes: gradedTable("lane", graded("lane"), metric),
      hours: gradedTable("hour", graded("hour"), metric),
      transactions: txScope === "all" ? all : filtered,
      items: itemsTable(itemRows(scopedWeek, scopedUsual)),
    };
    return { byList, txCounts: { all: all.rows.length, filtered: filtered.rows.length } };
  }, [scopedWeek, scopedUsual, usual, metric, threshold, txFilters, txScope, grades]);

  const storeName = signal?.label ?? "";
  const scope = scopeText(typeFilter, params.lpStart, params.lpEnd, pickedDay);
  const when = pickedDay ?? params.lpEnd;
  const chosen = LP_PRESETS.filter((p) => selected.has(p.id));

  const hasRows = chosen.some((p) => tables.byList[p.id].rows.length > 0);

  // Ticking Cashiers with no grade left on starts it on every grade again.
  const pickLists = (next: Set<LpExportList>) => {
    setSelected(next);
    if (next.has("cashiers") && !grades.size) setGrades(new Set(GRADE_CHIPS.map((g) => g.id)));
  };
  // Clearing the last grade unticks Cashiers.
  const toggleGrade = (grade: Grade) => {
    const next = flipped(grades, grade);
    setGrades(next);
    if (!next.size) setSelected(withAll(selected, ["cashiers"], false));
  };

  const downloadPresets = () => {
    const sections = chosen.map((p) => {
      const { head, rows } = tables.byList[p.id];
      return `${escCsv(`${p.label} | ${storeName} | ${scope}`)}\n${rowsToCsv(head, rows)}`;
    });
    if (chosen.some((p) => NAMES_CASHIERS.has(p.id))) sections.push(escCsv(DISCLAIMER));
    downloadCsv(
      sections.join("\n\n"),
      csvName(storeName, typeFilter, when, chosen.length === 1 ? chosen[0].label : "export"),
    );
    onClose();
  };
  const downloadCustom = () => {
    downloadCsv(customCsv(custom.table, custom.dims.has("cashier") ? DISCLAIMER : null), csvName(storeName, typeFilter, when, "custom"));
    onClose();
  };

  return {
    mode,
    setMode,
    subtitle: `${storeName} | ${scope}`,
    selected,
    pickLists,
    toggleList: (id: LpExportList) => pickLists(flipped(selected, id)),
    grades,
    toggleGrade,
    txScope,
    setTxScope,
    txCounts: tables.txCounts,
    custom,
    summary:
      mode === "custom"
        ? customSummary(custom.table.columns.length, custom.table.rows.length)
        : chosen.length && !hasRows
          ? "No rows to export"
          : datasetSummary(chosen.map((p) => p.label)),
    canDownload: mode === "custom" ? custom.table.rows.length > 0 : hasRows,
    download: mode === "custom" ? downloadCustom : downloadPresets,
  };
};
