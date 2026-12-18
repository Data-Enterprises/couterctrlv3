// Interfaces
import type { SavedView } from "../interfaces";

interface SavedViewsProps {
  views: SavedView[];
  view: string;
  onView: (view: string) => void;
}

/** The saved views down the left of the queue, each with its count; wide screens only. */
const SavedViews = ({ views, view, onView }: SavedViewsProps) => (
  <nav
    data-help="saved-views"
    aria-label="Saved views"
    className="hidden w-[180px] flex-none flex-col gap-0.5 overflow-y-auto border-r border-line_hair bg-fill_soft p-2 thin-scrollbar 2xl:flex"
  >
    {views.map((v) => (
      <div key={v.key} className="flex flex-col">
        {v.caption && (
          <span className="cc-caps px-2.5 pb-1 pt-3 text-[10px]">{v.caption}</span>
        )}
        <button
          type="button"
          onClick={() => onView(v.key)}
          aria-current={view === v.key}
          className={`flex h-8 w-full items-center gap-2 rounded-md px-2.5 text-left text-[12px] text-content transition-colors ${
            view === v.key
              ? "bg-custom-white font-semibold shadow-sm"
              : "font-medium hover:bg-custom-white/60"
          }`}
        >
          <span className="min-w-0 flex-1 truncate">{v.label}</span>
          <span className="flex-none font-semibold tabular-nums">{v.count}</span>
        </button>
      </div>
    ))}
  </nav>
);

export default SavedViews;
