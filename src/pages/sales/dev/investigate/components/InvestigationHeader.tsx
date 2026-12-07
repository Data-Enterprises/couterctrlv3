// Utils
import { usDate } from "../utils";

// Interfaces
import type { InvestigationTarget } from "../../../../../features/dev/devSalesLedgerSlice";

// Components
import NotebookHeader from "../../../../../components-dev/notebook/NotebookHeader";
import NotebookPair from "../../../../../components-dev/notebook/NotebookPair";
import Waves from "./Waves";

interface InvestigationHeaderProps {
  target: InvestigationTarget;
  twStart: string;
  twEnd: string;
  salesIn: boolean;
  allIn: boolean;
  /** Nothing left by the filters, so nothing to export. */
  empty: boolean;
  onBack: () => void;
  onExport: () => void;
}

/** The navy bar: the way out, the department and its week, the two stores, and the export. */
const InvestigationHeader = ({ target, twStart, twEnd, salesIn, allIn, empty, onBack, onExport }: InvestigationHeaderProps) => (
  <NotebookHeader
    crumbs={[target.subDeptName]}
    dates={`${usDate(twStart)} – ${usDate(twEnd)}`}
    datesHelp="supply-window"
    backTitle="Back to the comparison"
    centre={<NotebookPair mine={target.storeName} theirs={target.compareStoreName} />}
    // Only while something is still coming.
    waiting={!allIn ? <Waves sales={salesIn} all={allIn} /> : undefined}
    exportDisabled={empty}
    exports={[{ label: "Rows", what: "Every filtered row, as a CSV", onPick: onExport }]}
    helpPage="sales-investigate"
    onBack={onBack}
  />
);

export default InvestigationHeader;
