// Components
import Bar from "./Bar";
import SkeletonRows from "./SkeletonRows";

interface SkeletonPanelProps {
  /** What is loading, read out by screen readers. Leave out when an outer
   *  skeleton already says it. */
  label?: string;
  progress?: string;
  /** The panel's share of the row ("33%", "380px"); left out, it takes the
   *  rest. */
  width?: string;
  rows?: number;
  figures?: number;
  dot?: boolean;
  /** Figure column widths, a detail line and a row height, as
   *  `SkeletonRows` takes them. */
  cols?: string[];
  subline?: boolean;
  height?: number;
  /** KPI tiles under the header, as a detail panel has. */
  kpis?: number;
}

/**
 * A panel on its way: the navy header, any KPI tiles, then its rows, all as
 * bars, in the panel's own box.
 */
const SkeletonPanel = ({
  label,
  progress,
  width,
  rows,
  figures,
  dot,
  cols,
  subline,
  height,
  kpis = 0,
}: SkeletonPanelProps) => (
  <section
    aria-busy="true"
    className={`cc-panel shadow-lg ${width ? "" : "flex-1 min-w-0"}`}
    style={width ? { flexBasis: width, flexShrink: 0 } : undefined}
  >
    <div className="cc-navy-panel-header flex flex-col gap-2 pt-3">
      <Bar w="40%" h={14} onNavy />
      <Bar w="24%" h={10} onNavy />
    </div>
    {kpis > 0 && (
      <div
        className="grid gap-3 px-4 py-3 border-b border-line_hair"
        style={{ gridTemplateColumns: `repeat(${kpis}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: kpis }, (_, i) => (
          <div key={i} className="flex flex-col gap-2">
            <Bar w="50%" h={10} />
            <Bar w="72%" h={20} />
          </div>
        ))}
      </div>
    )}
    <SkeletonRows
      label={label}
      progress={progress}
      rows={rows}
      figures={figures}
      dot={dot}
      cols={cols}
      subline={subline}
      height={height}
    />
  </section>
);

export default SkeletonPanel;
