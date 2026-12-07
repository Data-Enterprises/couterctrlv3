// Interfaces
import type { ExportFilter } from "../interfaces";

// Components
import MultiSelectFilter from "../../../../../components-dev/filters/MultiSelectFilter";

interface ExportFiltersProps {
  filters: ExportFilter[];
}

/** What narrows the file, a list each; none picked means all. */
const ExportFilters = ({ filters }: ExportFiltersProps) => (
  <div className="flex items-center gap-x-4 gap-y-2 flex-wrap">
    {filters.map((f) => (
      <div key={f.label} className="flex items-center gap-2">
        <span className="text-[12px] font-semibold text-content">{f.label}</span>
        <MultiSelectFilter
          options={f.options}
          values={f.values}
          onChange={f.onChange}
          placeholder={`All ${f.label.toLowerCase()}`}
          noun={f.label.toLowerCase()}
          className="w-[160px]"
        />
      </div>
    ))}
  </div>
);

export default ExportFilters;
