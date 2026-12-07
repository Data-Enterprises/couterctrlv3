// Hooks
import { useState } from "react";

// Utils
import { CARD } from "../utils";

// Interfaces
import type { Bucket } from "../interfaces";

// Components
import MovedItems from "./components/MovedItems";
import WeekChart from "./components/WeekChart";
import WhatMoved from "./components/WhatMoved";

/** Who is winning and why: what moved each list and its weeks on the left, the items behind the step picked on the right. */
const Movement = () => {
  const [step, setStep] = useState<Bucket>("more");
  return (
    <div className="flex-1 min-h-0 flex gap-4 p-4">
      <div className={`w-[304px] flex-shrink-0 overflow-y-auto thin-scrollbar text-content ${CARD}`}>
        <WhatMoved step={step} onPick={setStep} />
        <WeekChart />
      </div>
      <MovedItems step={step} />
    </div>
  );
};

export default Movement;
