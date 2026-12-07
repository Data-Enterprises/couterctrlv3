// Interfaces
import type { SubDeptEntry } from "../../interfaces";

// Components
import MultiSelectFilter from "../../../../../components-dev/filters/MultiSelectFilter";

interface DeptPickProps {
  subDepts: SubDeptEntry[];
  value: string[];
  onChange: (v: string[]) => void;
  /** How many departments are graded: they grade in one at a time, so a file taken early is part of the store. */
  ready: string;
}

/** Which departments the two store-wide datasets cover; empty means all. */
const DeptPick = ({ subDepts, value, onChange, ready }: DeptPickProps) => (
  <div className="flex items-center gap-2 flex-wrap">
    <span className="text-[12px] font-semibold text-brand_slate">Departments</span>
    <MultiSelectFilter
      options={subDepts.map((d) => ({
        label: d.desc,
        value: d.key,
      }))}
      values={value}
      onChange={onChange}
      placeholder="All departments"
      noun="departments"
      className="w-[220px]"
    />
    <span className="text-[12px] text-brand_slate">Applies to both | {ready}</span>
  </div>
);

export default DeptPick;
