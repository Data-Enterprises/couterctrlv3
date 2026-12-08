// Hooks
import { useItemCompsCtx } from "../../hooks";
import { useReport, useWeekLoad } from "../../hooks/report";

// Utils
import { signedAmount } from "../../utils/format";
import { plural } from "../../utils/lists";
import { bucketOf } from "../../utils/report";
import { WEEKS } from "../../utils/weeks";
import { STEPS, stepsOf } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { Bucket } from "../../interfaces";

// Components
import PairCard from "../../components/PairCard";

interface WhatMovedProps {
  step: Bucket;
  onPick: (step: Bucket) => void;
}

/** What each step did to each list since the weeks before. A step opens its items. */
const WhatMoved = ({ step, onPick }: WhatMovedProps) => {
  const { metric } = useItemCompsCtx();
  const { items } = useReport();
  const { state } = useWeekLoad();
  const steps = {
    A: stepsOf(items, "A", metric),
    B: stepsOf(items, "B", metric),
  };
  // Sorting an item into a step needs the weeks before; until they are in, the rows hold their place.
  const ready = state.prior === "in";
  const change = (side: Side, key: Bucket) => {
    const value = ready ? steps[side][key] : 0;
    return value ? { text: signedAmount(value, metric), up: value > 0 } : null;
  };

  return (
    <PairCard
      title="What moved"
      sub={`vs prior ${WEEKS} weeks`}
      helpAnchor="bridges"
      ready={ready}
      picked={step}
      onPick={onPick}
      rows={STEPS.map((s) => ({
        ...s,
        sub: ready
          ? plural(
              items.filter((i) => bucketOf(i, metric) === s.key).length,
              "item",
            )
          : undefined,
        values: { A: change("A", s.key), B: change("B", s.key) },
      }))}
    />
  );
};

export default WhatMoved;
