// Hooks
import { useState } from "react";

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
      {/* Scrolls on a short window; the padding leaves room for the cards' shadows. */}
      <div className="w-[320px] -m-2 p-2 flex-shrink-0 flex flex-col gap-4 overflow-y-auto thin-scrollbar">
        <WhatMoved step={step} onPick={setStep} />
        <WeekChart />
      </div>
      <MovedItems step={step} onPick={setStep} />
    </div>
  );
};

export default Movement;
