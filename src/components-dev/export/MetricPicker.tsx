// Utils
import { AGG_OPTIONS, type AggFn } from "../../utils/csvExport";
import { PICKED_ROW } from "./utils";

// Interfaces
import type { MetricPick } from "./interfaces";

// Components
import PickBox from "./components/PickBox";
import ExportGroup from "./ExportGroup";

interface MetricPickerProps {
  metrics: { key: string; label: string }[];
  picks: Map<string, MetricPick>;
  onToggle: (key: string) => void;
  onFn: (key: string, fn: AggFn) => void;
}

/** A custom export's metrics: one to tick per row, and how each is combined. */
const MetricPicker = ({ metrics, picks, onToggle, onFn }: MetricPickerProps) => (
  <ExportGroup title="Metrics">
    <div>
      {metrics.map((m) => {
        const pick = picks.get(m.key)!;
        return (
          <div key={m.key} className={`flex items-center gap-2 pr-2 ${pick.enabled ? PICKED_ROW : ""}`}>
            <label className="flex-1 min-w-0 flex items-center gap-2.5 pl-3 py-[7px] cursor-pointer">
              <PickBox small checked={pick.enabled} onChange={() => onToggle(m.key)} />
              <span className="flex-1 min-w-0 text-[13px] leading-tight text-content">{m.label}</span>
            </label>
            {pick.enabled && (
              <select
                aria-label={`How ${m.label} is combined`}
                value={pick.fn}
                onChange={(e) => onFn(m.key, e.target.value as AggFn)}
                className="cc-field-sm h-6 pl-2 pr-7 leading-none text-[11.5px] flex-shrink-0"
              >
                {AGG_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        );
      })}
    </div>
  </ExportGroup>
);

export default MetricPicker;
