// Hooks
import { useMemo, useState } from "react";
import { useToast } from "../../../../components/toasts/hooks/useToast";

// Utils
import { withAll } from "../../../../components-dev/export/utils";
import { downloadCsv, rowsToCsv } from "../../../../utils/csvExport";
import { buildFacetRows, FACET_HEADERS, facetFileName } from "./facetExport";
import { FACETS, type FacetKey } from "./facetModel";
import { DRILL_PRESETS } from "./utils";

// Interfaces
import type { ExportMode } from "../../../../components-dev/export/interfaces";
import type {
  CashierTransaction,
  TransactionListItem,
} from "../../../../interfaces";
import type { WeekWindow } from "../lpActionsMetrics";

// Components
import CustomPanes from "../../../../components-dev/export/CustomPanes";
import ExportGroup from "../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../components-dev/export/ExportWindow";
import PickList from "../../../../components-dev/export/PickList";
import PresetOption from "../../../../components-dev/export/PresetOption";

interface DrillExportModalProps {
  onClose: () => void;
  rows: CashierTransaction[];
  lines: TransactionListItem[];
  windows: WeekWindow[];
  saleType: string;
  cashierName: string;
  cashierNumber: number;
  storeName: string;
  /** The facet on screen, so "current view" starts where the reader is. */
  currentFacet: FacetKey;
  linesLoading: boolean;
}

/** The drill's export, one row per value of each cut. Presets are the questions a reader already had on screen;
 *  Custom ticks the same cuts by hand, and the two write the same file. */
const DrillExportModal = ({
  onClose,
  rows,
  lines,
  windows,
  saleType,
  cashierName,
  cashierNumber,
  storeName,
  currentFacet,
  linesLoading,
}: DrillExportModalProps) => {
  const toast = useToast();
  const [mode, setMode] = useState<ExportMode>("presets");
  const [presets, setPresets] = useState<Set<string>>(new Set(["time"]));
  const [custom, setCustom] = useState<Set<FacetKey>>(new Set([currentFacet]));

  // Ordered as the pills are, so two selections of the same cuts produce
  // byte-identical files whichever mode built them.
  const ordered = useMemo(() => {
    const chosen =
      mode === "presets"
        ? new Set(
            DRILL_PRESETS.filter((p) => presets.has(p.id)).flatMap(
              (p) => p.facets,
            ),
          )
        : custom;
    return FACETS.map((f) => f.key).filter((k) => chosen.has(k));
  }, [mode, presets, custom]);
  const body = useMemo(
    () =>
      buildFacetRows({
        rows,
        lines,
        windows,
        saleType,
        facets: ordered,
        cashierName,
        cashierNumber,
        storeName,
      }),
    [
      rows,
      lines,
      windows,
      saleType,
      ordered,
      cashierName,
      cashierNumber,
      storeName,
    ],
  );

  const download = () => {
    downloadCsv(
      rowsToCsv(FACET_HEADERS, body),
      `${facetFileName(saleType, ordered, windows)}.csv`,
    );
    toast.success("Export successful");
    onClose();
  };

  const waiting = linesLoading &&
    FACETS.some((f) => f.needsLines && ordered.includes(f.key)) && (
      <div className="cc-notice text-[12px] leading-snug">
        Still reading the receipts — hour, item and tender will be incomplete
        until that finishes.
      </div>
    );

  return (
    <ExportWindow
      title={`Export ${saleType}`}
      subtitle={`${cashierName} | Cashier ${cashierNumber} | ${storeName}`}
      onClose={onClose}
      mode={mode}
      onMode={setMode}
      summary={
        ordered.length === 0
          ? "Pick at least one cut"
          : `${body.length.toLocaleString()} ${body.length === 1 ? "row" : "rows"} across ${ordered.length} ${ordered.length === 1 ? "cut" : "cuts"}`
      }
      disabled={body.length === 0}
      onDownload={download}
    >
      {mode === "presets" ? (
        <>
          <ExportGroup title="Data">
            {DRILL_PRESETS.map((p) => (
              <PresetOption
                key={p.id}
                label={p.label}
                description={p.description}
                checked={presets.has(p.id)}
                onToggle={() => setPresets((prev) => withAll(prev, [p.id], !prev.has(p.id)))}
              />
            ))}
          </ExportGroup>
          {waiting}
        </>
      ) : (
        <CustomPanes
          columns={FACET_HEADERS.map((h) => ({ key: h, label: h }))}
          rows={body.map((r) => Object.fromEntries(FACET_HEADERS.map((h, i) => [h, r[i]])))}
          empty={ordered.length ? "Nothing to export for those cuts." : "Pick at least one cut to see a preview."}
        >
          <PickList
            title="Cut by"
            options={FACETS}
            on={(k) => custom.has(k)}
            onPick={(k) => setCustom((prev) => withAll(prev, [k], !prev.has(k)))}
            onAll={(on) => setCustom(new Set(on ? FACETS.map((f) => f.key) : []))}
          />
          {waiting}
        </CustomPanes>
      )}
    </ExportWindow>
  );
};

export default DrillExportModal;
