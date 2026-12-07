// Utils
import { CAUSE_LABEL } from "../utils/deptInvestigation";

// Interfaces
import type { Summary, InvestigationTab } from "../interfaces";
import type { Desk, Holds, Supply } from "../utils/investigationSteps";

// Components
import NotebookTabs from "../../../../../components-dev/notebook/NotebookTabs";

interface InvestigationTabsProps {
  tab: InvestigationTab;
  onTab: (t: InvestigationTab) => void;
  salesIn: boolean;
  allIn: boolean;
  holds: Holds;
  summary: Summary;
  supply: Supply;
  desks: Desk[];
}

/** The investigation's tab bar: the steps as tabs, each showing its conclusion once it has one.
 *  Summary and Items need sales alone; Supply and Hand-off wait for orders and deliveries too. */
const InvestigationTabs = ({ tab, onTab, salesIn, allIn, holds, summary, supply, desks }: InvestigationTabsProps) => {
  // A conclusion is only worked out once the data behind it is in.
  const items = () => {
    const lead = summary.byCause.find((c) => c.cause !== "ahead" && c.dollars < 0);
    return lead ? CAUSE_LABEL[lead.cause] : "Nothing behind";
  };
  const lists = () => {
    // One list per person, however many causes each holds.
    const people = new Set(desks.filter((d) => d.actionable).map((d) => d.owner)).size;
    return people ? `${people} ${people === 1 ? "list" : "lists"}` : "No lists";
  };
  return (
    <NotebookTabs
      tab={tab}
      onTab={onTab}
      steps={[
        { key: "holds", title: "Summary", answer: salesIn ? (holds.verdict === "holds" ? "Holds" : "Doesn’t hold") : null },
        { key: "items", title: "Items", answer: allIn ? items() : null },
        { key: "supply", title: "Supply", answer: allIn ? `${supply.mine.orders} vs ${supply.theirs.orders} orders` : null },
        { key: "act", title: "Hand-off", answer: allIn ? lists() : null },
      ]}
    />
  );
};

export default InvestigationTabs;
