// Hooks
import { useState } from "react";
import { useLossPreventionCtx } from "../../../hooks";
import { useCustomExport } from "../../../hooks/customExport";

// Utils
import { customSummary, datasetSummary, withAll } from "../../../../../../components-dev/export/utils";
import { downloadCsv, escCsv, rowsToCsv } from "../../../../../../utils/csvExport";
import { csvName, DISCLAIMER, flipped, scopeText } from "../../../utils/csv";
import { customCsv } from "../../../utils/customExport";
import { RECEIPT_HEAD } from "../../utils/csv";
import { INVESTIGATION_PRESETS, RECEIPTS_PRESET } from "../utils";
import { stepCsv } from "../utils/evidence";

// Interfaces
import type { ExceptionLine } from "../../../../../../api/exceptionLines";
import type { ExportMode } from "../../../../../../components-dev/export/interfaces";
import type { Board } from "../../interfaces";
import type { InvestigationKind } from "../interfaces";

interface InvestigationExport {
  kind: InvestigationKind;
  type: string;
  who: string;
  fileWho: string;
  boards: Record<string, Board>;
  receipts: (string | number)[][];
  lines: ExceptionLine[];
  onClose: () => void;
}

/** An investigation's export: the ticked steps and receipts as one file, or a grouping of its receipts, always over the whole week. */
export const useInvestigationExport = ({ kind, type, who, fileWho, boards, receipts, lines, onClose }: InvestigationExport) => {
  const { params } = useLossPreventionCtx();
  const [mode, setMode] = useState<ExportMode>("presets");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const custom = useCustomExport(lines);
  const about = `${who} | ${scopeText(type, params.lpStart, params.lpEnd, null)}`;
  const steps = INVESTIGATION_PRESETS[kind];
  const stepIds = steps.map((p) => p.id);
  const chosen = [...steps, RECEIPTS_PRESET].filter((p) => selected.has(p.id));
  const save = (text: string, what: string) => {
    downloadCsv(text, csvName(fileWho, type, params.lpEnd, `investigation ${what}`));
    onClose();
  };

  const downloadPresets = () =>
    save(
      [
        ...chosen.map((p) => `${escCsv(`${p.label} | ${about}`)}\n${p.id === RECEIPTS_PRESET.id ? rowsToCsv(RECEIPT_HEAD, receipts) : stepCsv(p.label, boards[p.id])}`),
        escCsv(DISCLAIMER),
      ].join("\n\n"),
      chosen.length === 1 ? chosen[0].label : "export",
    );
  // A cashier's file is about a person whatever it groups by.
  const downloadCustom = () => save(customCsv(custom.table, kind === "cashier" || custom.dims.has("cashier") ? DISCLAIMER : null), "custom");

  return {
    mode,
    setMode,
    subtitle: about,
    steps,
    receipts: RECEIPTS_PRESET,
    selected,
    toggle: (id: string) => setSelected(flipped(selected, id)),
    allSteps: stepIds.every((id) => selected.has(id)),
    pickSteps: (on: boolean) => setSelected(withAll(selected, stepIds, on)),
    custom,
    summary: mode === "custom" ? customSummary(custom.table.columns.length, custom.table.rows.length) : datasetSummary(chosen.map((p) => p.label)),
    canDownload: mode === "custom" ? custom.table.rows.length > 0 : chosen.length > 0,
    download: mode === "custom" ? downloadCustom : downloadPresets,
  };
};
