// Hooks
import { useMemo, useState } from "react";
import { useLossPreventionCtx } from "../../hooks";
import { useOpenStore } from "../../hooks/store";

// Utils
import { downloadCsv, escCsv, rowsToCsv } from "../../../../../utils/csvExport";
import { csvName, DISCLAIMER, flipped, itemsTable, scopeText } from "../../utils/csv";
import { customTable } from "../../utils/customExport";
import { groupBySubject } from "../../utils/lines";
import { itemRows } from "../../utils/rows";
import { gradeRows, gradeTypeRows } from "../../utils/signals";
import { GRADE_CHIPS, gradedTable, LP_PRESETS, NAMES_CASHIERS, transactionsTable } from "../utils";

// Interfaces
import type { ExportMode } from "../../../../../components-dev/interfaces";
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
  const [dims, setDims] = useState<Set<string>>(new Set());
  const [figures, setFigures] = useState<Set<string>>(new Set());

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
  const custom = useMemo(() => customTable(scopedWeek, dims, figures), [scopedWeek, dims, figures]);

  const storeName = signal?.label ?? "";
  const scope = scopeText(typeFilter, params.lpStart, params.lpEnd, pickedDay);
  const when = pickedDay ?? params.lpEnd;
  const chosen = LP_PRESETS.filter((p) => selected.has(p.id));

  const toggleList = (id: LpExportList) => {
    setSelected(flipped(selected, id));
    if (id === "cashiers" && !grades.size) setGrades(new Set(GRADE_CHIPS.map((g) => g.id)));
  };
  // Picking a grade ticks Cashiers; clearing the last one unticks it.
  const toggleGrade = (grade: Grade) => {
    const next = flipped(grades, grade);
    setGrades(next);
    if (selected.has("cashiers") !== next.size > 0) setSelected(flipped(selected, "cashiers"));
  };
  const pickTxScope = (next: TxScope) => {
    setTxScope(next);
    setSelected(new Set(selected).add("transactions"));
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
    const rows = custom.rows.map((r) => custom.columns.map((c) => r[c.key] ?? ""));
    downloadCsv(
      rowsToCsv(custom.columns.map((c) => c.label), dims.has("cashier") ? [...rows, [DISCLAIMER]] : rows),
      csvName(storeName, typeFilter, when, "custom"),
    );
    onClose();
  };

  return {
    mode,
    setMode,
    subtitle: `${storeName} | ${scope}`,
    selected,
    toggleList,
    grades,
    toggleGrade,
    txScope,
    pickTxScope,
    txCounts: tables.txCounts,
    canDownload: chosen.some((p) => tables.byList[p.id].rows.length > 0),
    downloadPresets,
    dims,
    toggleDim: (key: string) => setDims(flipped(dims, key)),
    figures,
    toggleFigure: (key: string) => setFigures(flipped(figures, key)),
    custom,
    downloadCustom,
  };
};
