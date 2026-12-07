// Hooks
import { useLookupExport } from "./hooks";

// Utils
import { COLS } from "../utils";

// Interfaces
import type { DayBucket } from "../../interfaces";
import type { QueueItem } from "../../../../../features/dev/devItemLookupSlice";

// Components
import CustomPanes from "../../../../../components-dev/export/CustomPanes";
import ExportGroup from "../../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../../components-dev/export/ExportWindow";
import PickList from "../../../../../components-dev/export/PickList";
import PresetOption from "../../../../../components-dev/export/PresetOption";

interface LookupExportModalProps {
  queue: QueueItem[];
  selectedDescription: string;
  /** The timeline on screen — Sale, or whichever type is selected. */
  buckets: DayBucket[];
  selectedSaleType: string;
  /** Current item sells by weight — the daily Weight column is filled. */
  weighed: boolean;
  onClose: () => void;
}

/** The Item lookup CSV export pop-up. Presets offers the batch summary, the current item's daily breakdown and the
 *  by-sale-type rows; Custom picks a source and its columns with a live preview. */
const LookupExportModal = ({
  queue,
  selectedDescription,
  buckets,
  selectedSaleType,
  weighed,
  onClose,
}: LookupExportModalProps) => {
  const ex = useLookupExport({
    queue,
    selectedDescription,
    buckets,
    selectedSaleType,
    weighed,
    onClose,
  });

  return (
    <ExportWindow
      subtitle={`${queue.length.toLocaleString()} ${queue.length === 1 ? "item" : "items"} looked up`}
      onClose={onClose}
      mode={ex.mode}
      onMode={ex.setMode}
      summary={ex.summary}
      disabled={!ex.canDownload}
      onDownload={ex.handleDownload}
    >
      {ex.mode === "presets" ? (
        <ExportGroup title="Pick one">
          {ex.presetOptions.map((o) => (
            <PresetOption
              key={o.key}
              radio
              label={o.title}
              description={o.detail}
              note={o.note}
              disabled={!ex.available[o.key]}
              checked={ex.preset === o.key}
              onToggle={() => ex.setPreset(o.key)}
            />
          ))}
        </ExportGroup>
      ) : (
        <CustomPanes
          columns={ex.custom.cols}
          rows={ex.previewRows}
          empty={ex.custom.cols.length ? "Nothing to preview yet." : "Pick at least one column to see a preview."}
        >
          <PickList title="Data source" radio options={ex.sources} on={(k) => ex.source === k} onPick={ex.setSource} />
          <PickList
            title="Columns"
            options={COLS[ex.source]}
            on={(k) => ex.chosenCols[ex.source].has(k)}
            onPick={(k) => ex.toggleCol(ex.source, k)}
            onAll={ex.toggleAllCols}
          />
        </CustomPanes>
      )}
    </ExportWindow>
  );
};

export default LookupExportModal;
