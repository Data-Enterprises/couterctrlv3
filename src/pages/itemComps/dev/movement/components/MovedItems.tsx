// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useReport, useWeekLoad } from "../../hooks/report";

// Utils
import { CARD } from "../../utils";
import { bucketItems } from "../../utils/report";
import { WEEKS } from "../../utils/weeks";
import { STEPS } from "../utils";

// Interfaces
import type { Bucket } from "../../interfaces";

// Components
import Carousel from "../../../../../components-dev/Carousel";
import StepHead from "./StepHead";
import StepItems from "./StepItems";

interface MovedItemsProps {
  step: Bucket;
  onPick: (step: Bucket) => void;
}

/** The items behind each step, a slide each, on the step picked in What moved. Its own tabs pick the step back, so the two always agree. */
const MovedItems = ({ step, onPick }: MovedItemsProps) => {
  const { metric } = useItemCompsCtx();
  const report = useReport();
  const { state } = useWeekLoad();
  // Sorting an item into a step needs the weeks before.
  if (state.prior !== "in")
    return (
      <div
        className={`flex-1 min-w-0 flex items-center justify-center text-[13px] font-medium text-content ${CARD}`}
        data-help="movers"
      >
        {state.prior === "loading"
          ? `Loading the prior ${WEEKS} weeks`
          : `The prior ${WEEKS} weeks didn't load`}
      </div>
    );

  const lists = STEPS.map((s) => ({
    ...s,
    items: bucketItems(report.items, s.key, metric),
  }));
  const at = STEPS.findIndex((s) => s.key === step);

  return (
    <div className={`flex-1 min-w-0 overflow-hidden text-content ${CARD}`}>
      <Carousel
        bare
        fill
        helpAnchor="movers"
        at={at}
        onAt={(i) => onPick(STEPS[i].key)}
        above={<StepHead items={lists[at].items} />}
        slides={lists.map((l) => ({
          label: l.label,
          count: l.items.length,
          body: <StepItems items={l.items} />,
        }))}
      />
    </div>
  );
};

export default MovedItems;
