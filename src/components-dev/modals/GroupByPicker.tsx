// Interfaces
import type { DimDef } from "../interfaces/index";

interface GroupByPickerProps {
  dims: DimDef[];
  groupBy: Set<string>;
  onToggle: (key: string) => void;
  /** The list's heading, if not "Group By". */
  title?: string;
}

/** A custom export's checkbox list: what to group by, or another choice under its own title. */
const GroupByPicker = ({ dims, groupBy, onToggle, title = "Group By" }: GroupByPickerProps) => (
  <div>
    <p className="text-[10px] font-semibold uppercase tracking-wide text-content mb-2">
      {title}
    </p>
    <div className="space-y-1.5">
      {dims.map((d) => (
        <label key={d.key} className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={groupBy.has(d.key)}
            onChange={() => onToggle(d.key)}
            className="cc-checkbox flex-shrink-0"
          />
          <span className="text-[12px] text-content">{d.label}</span>
        </label>
      ))}
    </div>
  </div>
);

export default GroupByPicker;
