// Hooks
import { useItemReportExport } from "./hooks";

// Utils
import { COLS, PRESETS } from "./utils";

// Interfaces
import type { SheetRow, ReceiptLine } from "../interfaces";

// Components
import CustomPanes from "../../../../components-dev/export/CustomPanes";
import ExportGroup from "../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../components-dev/export/ExportWindow";
import PickList from "../../../../components-dev/export/PickList";
import PresetOption from "../../../../components-dev/export/PresetOption";
import ExportFilters from "./components/ExportFilters";

interface ItemReportExportModalProps {
  onClose: () => void;
  storeName: string;
  dateLabel: string;
  lookbackDays: number;
  rows: SheetRow[];
  receiptsByUpc: Record<string, ReceiptLine[]>;
  receivingComplete: boolean;
}

/**
 * CSV export for Item Actions.
 *
 * The sheet is the deliverable and this is the same sheet in a file — same
 * rows, same order, same action, same evidence sentence. Anyone comparing the
 * screen against the download should find them identical, because the export is
 * how most of this report is actually read: away from the app, in the tool
 * these people already live in.
 *
 * The evidence column carries the written finding verbatim. A row that says
 * "cost up 6% across the last three deliveries and the shelf price didn't
 * follow" survives being opened a week later by someone who wasn't here;
 * eleven columns of percentages do not.
 *
 * Three grains, kept apart. Items are one row per UPC, price periods one row
 * per price held, receipts one row per delivery — joining them would repeat an
 * item's totals down every period and multiply its sales in a pivot.
 */
const ItemReportExportModal = ({
  onClose,
  storeName,
  dateLabel,
  lookbackDays,
  rows,
  receiptsByUpc,
  receivingComplete,
}: ItemReportExportModalProps) => {
  const ex = useItemReportExport({
    onClose,
    storeName,
    dateLabel,
    lookbackDays,
    rows,
    receiptsByUpc,
    receivingComplete,
  });
  const notice = !receivingComplete && (
    <div className="cc-notice text-[12px] leading-snug">
      Deliveries are still being read. Actions that depend on receivers are
      provisional, and receiving columns will be blank for items the walk hasn't
      reached.
    </div>
  );

  return (
    <ExportWindow
      subtitle={`${storeName} | ${dateLabel}`}
      onClose={onClose}
      mode={ex.mode}
      onMode={ex.setMode}
      summary={ex.summary}
      disabled={!ex.canDownload}
      onDownload={ex.handleDownload}
    >
      {ex.mode === "presets" ? (
        <>
          {notice}
          <ExportGroup title="Who is this for?">
            {PRESETS.map((p) => (
              <PresetOption
                key={p.key}
                radio
                label={p.title}
                description={p.blurb}
                checked={ex.presetKey === p.key}
                onToggle={() => ex.setPresetKey(p.key)}
              >
                {p.filters.length > 0 && <ExportFilters filters={ex.filters} />}
              </PresetOption>
            ))}
          </ExportGroup>
        </>
      ) : (
        <CustomPanes
          columns={ex.activeCols}
          rows={ex.rowsOut}
          empty={ex.rowsOut.length === 0 ? "Nothing matches those filters." : "Pick at least one column to see a preview."}
        >
          {notice}
          <ExportFilters filters={ex.filters} />
          <PickList title="Data source" radio options={ex.sources} on={(k) => ex.source === k} onPick={ex.setSource} />
          <PickList
            title="Columns"
            options={COLS[ex.source]}
            on={(k) => ex.picked[ex.source].has(k)}
            onPick={ex.toggleCol}
            onAll={ex.toggleAllCols}
          />
        </CustomPanes>
      )}
    </ExportWindow>
  );
};

export default ItemReportExportModal;
