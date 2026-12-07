// Hooks
import { useState } from "react";
import { useLossPreventionCtx } from "../../../hooks";
import { useCustomExport } from "../../../hooks/customExport";

// Utils
import { downloadCsv, escCsv, rowsToCsv } from "../../../../../../utils/csvExport";
import { csvName, DISCLAIMER, flipped, scopeText } from "../../../utils/csv";
import { customCsv } from "../../../utils/customExport";
import { RECEIPT_HEAD } from "../../utils/csv";
import { INVESTIGATION_PRESETS, RECEIPTS_PRESET } from "../utils";
import { stepCsv } from "../utils/evidence";

// Interfaces
import type { ExceptionLine } from "../../../../../../api/exceptionLines";
import type { ExportMode } from "../../../../../../components-dev/interfaces";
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
  const chosen = INVESTIGATION_PRESETS[kind].filter((p) => selected.has(p.id));
  const save = (text: string, what: string) => {
    downloadCsv(text, csvName(fileWho, type, params.lpEnd, `investigation ${what}`));
    onClose();
  };

  return {
    mode,
    setMode,
    subtitle: about,
    presets: INVESTIGATION_PRESETS[kind],
    selected,
    toggle: (id: string) => setSelected(flipped(selected, id)),
    downloadPresets: () =>
      save(
        [
          ...chosen.map((p) => `${escCsv(`${p.label} | ${about}`)}\n${p.id === RECEIPTS_PRESET ? rowsToCsv(RECEIPT_HEAD, receipts) : stepCsv(p.label, boards[p.id])}`),
          escCsv(DISCLAIMER),
        ].join("\n\n"),
        chosen.length === 1 ? chosen[0].label : "export",
      ),
    custom,
    // A cashier's file is about a person whatever it groups by.
    downloadCustom: () => save(customCsv(custom.table, kind === "cashier" || custom.dims.has("cashier") ? DISCLAIMER : null), "custom"),
  };
};
