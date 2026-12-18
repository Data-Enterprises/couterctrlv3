// Components
import SkeletonPanel from "./SkeletonPanel";

interface PageSkeletonProps {
  /** What is loading, read out by screen readers. */
  label: string;
  /** Progress worth showing, under the detail panel's header. */
  progress?: string;
  /** The list panel's share of the row, as the page lays it out. */
  listWidth: string;
  listRows?: number;
  listFigures?: number;
  /** The list's figure column widths, as `SkeletonRows` takes them. */
  listCols?: string[];
  /** Severity dots on the list rows, as a graded list has. */
  dot?: boolean;
  detailRows?: number;
  detailFigures?: number;
  /** KPI tiles across the top of the detail panel. */
  kpis?: number;
  /** False where the page opens with nothing picked, its right side an empty
   *  prompt until a row is chosen: only the list is sketched. */
  detail?: boolean;
}

/**
 * A results page on its way after a search: the list panel at the page's
 * own width and the detail panel beside it, as bars, in place of a loading
 * pill over a blank screen.
 */
const PageSkeleton = ({
  label,
  progress,
  listWidth,
  listRows = 12,
  listFigures = 2,
  listCols,
  dot = false,
  detailRows = 8,
  detailFigures = 3,
  kpis = 4,
  detail = true,
}: PageSkeletonProps) => (
  <div className="h-[calc(100vh-3rem)] overflow-hidden p-4 flex gap-4 select-none">
    <SkeletonPanel
      label={detail ? undefined : label}
      progress={detail ? undefined : progress}
      width={listWidth}
      rows={listRows}
      figures={listFigures}
      cols={listCols}
      dot={dot}
    />
    {detail && (
      <SkeletonPanel
        label={label}
        progress={progress}
        rows={detailRows}
        figures={detailFigures}
        kpis={kpis}
      />
    )}
  </div>
);

export default PageSkeleton;
