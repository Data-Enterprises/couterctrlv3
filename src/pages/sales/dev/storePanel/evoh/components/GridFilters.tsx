// Hooks
import { useEvohDownload } from "../hooks/export";

// Interfaces
import type { EvohGridState } from "../interfaces";

// Components
import MultiSelectFilter from "../../../../../../components-dev/filters/MultiSelectFilter";
import TextFilter from "../../../../../../components-dev/filters/TextFilter";

interface GridFiltersProps {
  grid: EvohGridState;
}

/** The grid's search and sub depts, on every slide, and Flagged on All items:
 *  the items that sold more than they received or have no receiver. Export
 *  downloads what the grid is showing, every page of it. */
const GridFilters = ({ grid }: GridFiltersProps) => {
  const download = useEvohDownload();
  const flagOn = grid.pick === "flag";
  return (
    <div data-help="evoh-filters" className="flex flex-wrap items-center gap-2 text-[12px]">
      <div className="flex w-[200px]">
        <TextFilter value={grid.search} onChange={grid.setSearch} placeholder="Item or UPC" />
      </div>
      <MultiSelectFilter
        options={grid.deptOptions}
        values={grid.depts}
        onChange={grid.setDepts}
        placeholder="All sub departments"
        noun="sub depts"
        className="w-[170px]"
      />
      {grid.at === 0 && (
        <button
          type="button"
          aria-pressed={flagOn}
          onClick={() => grid.setPick(flagOn ? "all" : "flag")}
          className={`h-6 px-2 rounded border font-semibold tabular-nums transition-colors ${
            flagOn
              ? "bg-filter_active border-filter_active_border"
              : "bg-custom-white border-brand_line_2 hover:border-brand_slate"
          }`}
        >
          Flagged {grid.flagged.toLocaleString("en-US")}
        </button>
      )}
      {grid.narrowed && (
        <button
          type="button"
          onClick={grid.clear}
          className="underline underline-offset-2 cc-muted-link"
        >
          Clear filters
        </button>
      )}
      <button
        type="button"
        data-help="evoh-export"
        disabled={grid.shown.length === 0}
        title="Download these items with their KPIs and averages"
        onClick={() => download(grid.shown, grid.scope)}
        className="ml-auto text-[12px] cc-btn-primary"
      >
        Export
      </button>
    </div>
  );
};

export default GridFilters;
