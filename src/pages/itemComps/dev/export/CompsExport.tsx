// Hooks
import { useCompsExport } from "./hooks";

// Utils
import {
  customSummary,
  datasetSummary,
  withAll,
} from "../../../../components-dev/export/utils";
import { plural } from "../utils/lists";
import { DIMS, METRICS } from "./utils";

// Interfaces
import type { Preset } from "./interfaces";

// Components
import CustomBuilder from "../../../../components-dev/export/CustomBuilder";
import ExportGroup from "../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../components-dev/export/ExportWindow";
import OptionChips from "../../../../components-dev/export/OptionChips";
import PresetOption from "../../../../components-dev/export/PresetOption";

interface CompsExportProps {
  onClose: () => void;
}

/** The report's export: each list's UPCs, the items or the stores with their figures, or columns of the user's own. */
const CompsExport = ({ onClose }: CompsExportProps) => {
  const ex = useCompsExport(onClose);
  const presets: {
    id: Preset;
    label: string;
    description: string;
    note: string;
  }[] = [
    {
      id: "upcsA",
      label: `UPCs of ${ex.listNames.A}`,
      description: "One column of UPCs, ready to paste",
      note: plural(ex.counts.upcsA, "row"),
    },
    {
      id: "upcsB",
      label: `UPCs of ${ex.listNames.B}`,
      description: "One column of UPCs, ready to paste",
      note: plural(ex.counts.upcsB, "row"),
    },
    {
      id: "items",
      label: "Both lists with figures",
      description: "Each item: list, UPC, name, sales, units, prior, change",
      note: plural(ex.counts.items, "row"),
    },
    {
      id: "stores",
      label: "By store",
      description: `Each store: ${ex.listNames.A}, ${ex.listNames.B}, both, A's share, prior`,
      note: plural(ex.counts.stores, "row"),
    },
  ];
  const ids = presets.map((p) => p.id);
  const custom = ex.mode === "custom";

  return (
    <ExportWindow
      subtitle={ex.subtitle}
      onClose={onClose}
      mode={ex.mode}
      onMode={ex.setMode}
      summary={
        custom
          ? customSummary(ex.custom.columns.length, ex.custom.rows.length)
          : datasetSummary(
              presets.filter((p) => ex.picked.has(p.id)).map((p) => p.label),
              true,
            )
      }
      disabled={
        custom
          ? !ex.custom.columns.length || !ex.custom.rows.length
          : !ex.picked.size
      }
      onDownload={ex.download}
    >
      {custom ? (
        <CustomBuilder
          dims={DIMS}
          groupBy={ex.custom.groupBy}
          onGroupBy={ex.custom.toggleGroupBy}
          metrics={METRICS}
          picks={ex.custom.picks}
          onMetric={(key) =>
            ex.custom.change(key, {
              enabled: !ex.custom.picks.get(key)?.enabled,
            })
          }
          onMetricFn={(key, fn) => ex.custom.change(key, { fn })}
          columns={ex.custom.columns}
          rows={ex.custom.rows}
        />
      ) : (
        <ExportGroup
          title="Lists and figures"
          allOn={ids.every((id) => ex.picked.has(id))}
          onAll={(on) => ex.pickAll(withAll(ex.picked, ids, on))}
        >
          {presets.map((p) => (
            <PresetOption
              key={p.id}
              label={p.label}
              description={p.description}
              note={p.note}
              checked={ex.picked.has(p.id)}
              onToggle={() => ex.toggle(p.id)}
            >
              {p.id === "stores" && (
                <OptionChips
                  label="Rows"
                  chips={[
                    { id: "each", label: "Each store" },
                    { id: "group", label: "Total only" },
                  ]}
                  on={(id) => ex.storeRows === id}
                  onPick={ex.setStoreRows}
                />
              )}
            </PresetOption>
          ))}
        </ExportGroup>
      )}
    </ExportWindow>
  );
};

export default CompsExport;
