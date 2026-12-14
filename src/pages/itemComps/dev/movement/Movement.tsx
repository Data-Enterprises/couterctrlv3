// Hooks
import { useState } from "react";
import { useItemCompsCtx } from "../hooks";
import { useReport, useWeekLoad, useWeekReadouts } from "../hooks/report";

// Utils
import { weekPairs } from "../utils/report";

// Interfaces
import type { Bucket } from "../interfaces";

// Components
import WeekChart from "../components/WeekChart";
import MovedItems from "./components/MovedItems";
import WhatMoved from "./components/WhatMoved";

/** Who is winning and why: what moved each list and its weeks on the left, the items behind the step picked on the right. */
const Movement = () => {
  const { metric } = useItemCompsCtx();
  const { weeks } = useReport();
  const readouts = useWeekReadouts();
  const { state } = useWeekLoad();
  const [step, setStep] = useState<Bucket>("more");

  return (
    <div className="flex-1 min-h-0 flex gap-4 p-4">
      {/* Scrolls on a short window; the padding leaves room for the cards' shadows. */}
      <div className="w-[360px] -m-2 p-2 flex-shrink-0 flex flex-col gap-4 overflow-y-auto thin-scrollbar">
        <WhatMoved step={step} onPick={setStep} />
        <WeekChart
          sub={metric === "qty" ? "units" : "net sales"}
          metric={metric}
          weeks={{
            now: weekPairs(weeks.now, metric),
            prior: weekPairs(weeks.prior, metric),
          }}
          prior={state.prior}
          readouts={readouts}
        />
      </div>
      <MovedItems step={step} onPick={setStep} />
    </div>
  );
};

export default Movement;
