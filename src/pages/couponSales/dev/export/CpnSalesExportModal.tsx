// Hooks
import { useCpnSalesExport } from "./hooks";

// Utils
import { CPN_SALES_DIMS, CPN_SALES_METRICS, PRESET_GROUPS, SCOPE_CHIPS, SCOPE_OPTIONS } from "./utils";

// Interfaces
import type { CouponItem } from "../../../../interfaces";

// Components
import CustomBuilder from "../../../../components-dev/export/CustomBuilder";
import ExportGroup from "../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../components-dev/export/ExportWindow";
import OptionChips from "../../../../components-dev/export/OptionChips";
import PickList from "../../../../components-dev/export/PickList";
import PresetOption from "../../../../components-dev/export/PresetOption";

interface CpnSalesExportModalProps {
  /** Coupons for the selected store. The whole-search set is offered too —
   *  the store list is graded across every store, so an export limited to one
   *  of them wouldn't reproduce what the left panel shows. */
  storeCoupons: CouponItem[];
}

/** The Coupon Sales export: presets to tick, or a custom export with a live preview, for the selected store or
 *  every store in the search, downloaded as one CSV. */
const CpnSalesExportModal = ({ storeCoupons }: CpnSalesExportModalProps) => {
  const x = useCpnSalesExport(storeCoupons);

  return (
    <ExportWindow
      subtitle={x.scope === "all" ? "All stores in search" : "Selected store"}
      onClose={x.close}
      mode={x.mode}
      onMode={x.setMode}
      summary={x.summary}
      disabled={!x.canExport}
      onDownload={x.handleExport}
      closeOnBackdrop={false}
    >
      {x.mode === "presets" ? (
        <>
          <OptionChips label="Stores" chips={SCOPE_CHIPS} on={(s) => x.scope === s} onPick={x.setScope} />
          {PRESET_GROUPS.map(({ title, presets }) => {
            const keys = presets.map((p) => p.key);
            return (
              <ExportGroup
                key={title}
                title={title}
                allOn={keys.every((k) => x.presets.has(k))}
                onAll={(on) => x.toggleAll(keys, on)}
              >
                {presets.map(({ key, label, desc }) => (
                  <PresetOption
                    key={key}
                    label={label}
                    description={desc}
                    checked={x.presets.has(key)}
                    onToggle={() => x.togglePreset(key)}
                  />
                ))}
              </ExportGroup>
            );
          })}
        </>
      ) : (
        <CustomBuilder
          dims={CPN_SALES_DIMS}
          groupBy={x.groupBy}
          onGroupBy={x.toggleDim}
          metrics={CPN_SALES_METRICS}
          picks={x.metrics}
          onMetric={x.toggleMetric}
          onMetricFn={x.setMetricFn}
          columns={x.previewColumns}
          rows={x.previewRows}
        >
          <PickList title="Stores" radio options={SCOPE_OPTIONS} on={(s) => x.scope === s} onPick={x.setScope} />
        </CustomBuilder>
      )}
    </ExportWindow>
  );
};

export default CpnSalesExportModal;
