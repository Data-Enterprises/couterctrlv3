// Hooks
import { Fragment, useEffect, useRef, type ReactNode } from "react";

// Interfaces
import type { HelpPage } from "../../constants/helpPages";

// Components
import { ArrowDownTrayIcon } from "@heroicons/react/24/outline";
import PageInfoButton from "../PageInfoButton";

interface NotebookHeaderProps {
  /** Where you are, left to right after Back, divided by bars. */
  crumbs: string[];
  /** The window the notebook reads, after the crumbs. */
  dates: string;
  /** The `data-help` the ? panel points at for the dates. */
  datesHelp?: string;
  backTitle: string;
  /** What is being read, in the middle of the bar. */
  centre: ReactNode;
  /** Shown while something is still loading, beside the export. */
  waiting?: ReactNode;
  exportDisabled: boolean;
  exportTitle: string;
  helpPage: HelpPage;
  onBack: () => void;
  onExport: () => void;
}

/** A notebook's navy bar: the way out and where you are, what is being read, and the export. */
const NotebookHeader = ({
  crumbs,
  dates,
  datesHelp,
  backTitle,
  centre,
  waiting,
  exportDisabled,
  exportTitle,
  helpPage,
  onBack,
  onExport,
}: NotebookHeaderProps) => {
  // Back takes the focus on arrival: it is in the same place on every tab.
  const backRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="flex-shrink-0 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-4 py-2.5 bg-brand_navy animate-nb-drop motion-reduce:animate-none">
      <span className="flex items-center gap-2.5 min-w-0 justify-self-start">
        <button
          ref={backRef}
          onClick={onBack}
          title={backTitle}
          className="flex-shrink-0 text-custom-white text-[12.5px] font-semibold hover:underline rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-custom-white/70"
        >
          ‹ Back
        </button>
        {crumbs.map((c, i) => (
          <Fragment key={i}>
            <span className="flex-shrink-0 text-[12.5px] text-custom-white/95">|</span>
            <span className={`text-[12.5px] cc-navy-title ${i === crumbs.length - 1 ? "truncate" : "flex-shrink-0"}`}>{c}</span>
          </Fragment>
        ))}
        <span
          data-help={datesHelp}
          className="hidden lg:inline flex-shrink-0 text-[12.5px] font-semibold text-custom-white/95 whitespace-nowrap tabular-nums"
        >
          {dates}
        </span>
      </span>

      {centre}

      <span className="flex items-center gap-3 justify-self-end">
        {waiting}
        <button
          data-help="export"
          onClick={onExport}
          disabled={exportDisabled}
          title={exportDisabled ? "Nothing to export yet" : exportTitle}
          aria-label="Export CSV"
          className="flex-shrink-0 text-custom-white hover:text-custom-white/80 disabled:opacity-40 disabled:hover:text-custom-white transition-colors rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-custom-white/70"
        >
          <ArrowDownTrayIcon className="w-[18px] h-[18px]" />
        </button>
        <PageInfoButton page={helpPage} variant="navy" title="How this report works" />
      </span>
    </div>
  );
};

export default NotebookHeader;
