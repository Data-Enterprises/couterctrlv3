// Hooks
import { useState } from "react";

// Interfaces
import type { Bucket } from "../interfaces";

// Components
import MovedItems from "./components/MovedItems";
import WeekChart from "./components/WeekChart";
import WhatMoved from "./components/WhatMoved";

/** Who is winning and why: what moved each list, the weeks, and the items behind the step picked. */
const Movement = () => {
  const [step, setStep] = useState<Bucket>("more");
  return (
    <div className="cc-scroll flex flex-col gap-4 p-4">
      <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-4 flex-shrink-0">
        <WhatMoved step={step} onPick={setStep} />
        <WeekChart />
      </div>
      <MovedItems step={step} />
    </div>
  );
};

export default Movement;
