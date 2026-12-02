// Interfaces
import type { ReactNode } from "react";

// Components
import BackButton from "../BackButton";

interface CompareHeadProps {
  /** Clears the counterpart, back to the store on its own. */
  onBack: () => void;
  /** The comparison's headline, a sentence or a bar; it takes the row's spare width. */
  headline: ReactNode;
  /** Named after "vs" at the right of the row; left out where the headline already names it. */
  vsName?: string;
  /** Controls at the far right: a switch, the ? button. */
  right?: ReactNode;
  /** What sits under the row: a bar, a strip. Each brings its own top margin. */
  children?: ReactNode;
}

/**
 * The head of every tab in compare mode, on every page that has one: Back, the headline, who the store is
 * measured against, any controls, and whatever the tab sets beneath. One copy, so the mode looks and behaves
 * the same everywhere and changes everywhere at once.
 */
const CompareHead = ({ onBack, headline, vsName, right, children }: CompareHeadProps) => (
  <div className="flex-shrink-0 px-4 pt-2.5 pb-3 border-b-2 border-brand_navy/20">
    <div className="flex items-center gap-2.5">
      <BackButton tone="light" title="Back to all stores" onClick={onBack} />
      <div className="min-w-0 flex-1">{headline}</div>
      {vsName && <span className="flex-shrink-0 text-[11.5px] text-content/95 truncate max-w-[220px]">vs {vsName}</span>}
      {right}
    </div>
    {children}
  </div>
);

export default CompareHead;
