// Hooks
import { useForecastCtx } from "../hooks";
import { useForecastExport } from "./hooks";

// Utils
import { COLS } from "./utils";
import { getStoreName } from "../../../../utils";

// Components
import CustomPanes from "../../../../components-dev/export/CustomPanes";
import ExportGroup from "../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../components-dev/export/ExportWindow";
import OptionChips from "../../../../components-dev/export/OptionChips";
import PickList from "../../../../components-dev/export/PickList";
import PresetOption from "../../../../components-dev/export/PresetOption";

interface ForecastExportModalProps {
  onClose: () => void;
}

/** The Forecast export: presets to tick, each downloading as its own file, or a custom one with its rows and columns
 *  picked. The tiers in scope cover both. */
const ForecastExportModal = ({ onClose }: ForecastExportModalProps) => {
  const { storeids, search, assignedStores } = useForecastCtx();
  const x = useForecastExport(onClose);

  const scopeLabel = storeids.includes(",")
    ? `${storeids.split(",").length} stores`
    : getStoreName(assignedStores, Number(storeids));

  const tiers = (
    <OptionChips
      label="Tiers"
      chips={x.tierChips}
      on={(t) => x.tiers.includes(t)}
      onPick={x.toggleTier}
      hint={x.tiers.length === 0 ? "None picked covers every tier." : undefined}
    />
  );

  return (
    <ExportWindow
      subtitle={`${scopeLabel} | 90 days ending ${search.singleDate}`}
      onClose={onClose}
      mode={x.mode}
      onMode={x.setMode}
      summary={x.summary}
      disabled={!x.canDownload}
      onDownload={x.download}
    >
      {x.mode === "presets" ? (
        <>
          {tiers}
          <ExportGroup title="Data">
            {x.presetDatasets.map(({ id, label, description, note, disabled }) => (
              <PresetOption
                key={id}
                label={label}
                description={description}
                note={note}
                disabled={disabled}
                checked={!disabled && x.selected.has(id)}
                onToggle={() => x.togglePreset(id)}
              />
            ))}
          </ExportGroup>
          <p className="text-[12px] leading-snug text-brand_slate">
            Prices, ad days and notes export as they stand on screen, not as they first loaded.
          </p>
        </>
      ) : (
        <CustomPanes
          columns={x.activeCols}
          rows={x.previewRows}
          empty={
            x.customRows.length === 0
              ? "No rows in scope — tick items in the panel or switch to All items."
              : "Pick at least one column to see a preview."
          }
        >
          <PickList title="Rows" radio options={x.scopes} on={(s) => x.customScope === s} onPick={x.setCustomScope} />
          {tiers}
          <PickList title="Columns" options={COLS} on={(c) => x.cols.has(c)} onPick={x.toggleCol} onAll={x.toggleAllCols} />
        </CustomPanes>
      )}
    </ExportWindow>
  );
};

export default ForecastExportModal;
