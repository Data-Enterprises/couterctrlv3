// Hooks
import { useState } from "react";
import { useCarts } from "../hooks/receipts";
import { useSideNames } from "../hooks/report";

// Utils
import { CARD } from "../utils";
import { dealGap, MEASURES } from "../utils/carts";
import { basketFigures, cartWeeks } from "./utils";

// Interfaces
import type { MeasureKey } from "../interfaces";

// Components
import Carousel from "../../../../components-dev/Carousel";
import Figures from "../components/Figures";
import PairCard from "../components/PairCard";
import WeekChart from "../components/WeekChart";
import CartSlide from "./components/CartSlide";

/** Whether a deal brings a bigger cart: the gaps and the weeks on the left, the carts behind the gap picked on the right. */
const Baskets = () => {
  const { sums, weeks, stores } = useCarts();
  const names = useSideNames();
  const [picked, setPicked] = useState<MeasureKey>("spend");

  return (
    <div
      className="flex-1 min-h-[400px] flex flex-col text-content"
      data-help="baskets"
    >
      <Figures figures={basketFigures(sums, names)} />
      <div className="flex-1 min-h-0 flex gap-4 p-4">
        {/* Scrolls on a short window; the padding leaves room for the cards' shadows. */}
        <div className="w-[320px] -m-2 p-2 flex-shrink-0 flex flex-col gap-4 overflow-y-auto thin-scrollbar">
          <PairCard
            title="Deal baskets"
            sub="vs regular baskets"
            helpAnchor="deal-carts"
            picked={picked}
            onPick={setPicked}
            rows={MEASURES.map((m) => ({
              key: m.key,
              label: m.label,
              sub: m.sub,
              values: { A: dealGap(m, sums.A), B: dealGap(m, sums.B) },
            }))}
          />
          {/* Only the last weeks' receipts are read. */}
          <WeekChart
            sub="baskets"
            metric="qty"
            weeks={{ now: cartWeeks(weeks), prior: [] }}
            prior="in"
          />
        </div>
        <div className={`flex-1 min-w-0 overflow-hidden ${CARD}`}>
          <Carousel
            bare
            fill
            helpAnchor="cart-slides"
            at={MEASURES.findIndex((m) => m.key === picked)}
            onAt={(i) => setPicked(MEASURES[i].key)}
            slides={MEASURES.map((m) => ({
              label: m.label,
              body: <CartSlide measure={m} sums={sums} stores={stores} />,
            }))}
          />
        </div>
      </div>
    </div>
  );
};

export default Baskets;
