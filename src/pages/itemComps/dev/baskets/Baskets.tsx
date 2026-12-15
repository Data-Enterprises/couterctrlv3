// Hooks
import { useState } from "react";
import { useCartLoad, useCartSums, useCartWeeks } from "../hooks/carts";
import { useSideNames } from "../hooks/report";

// Utils
import { CARD } from "../utils";
import { MEASURES } from "../utils/carts";
import { WEEKS } from "../utils/weeks";
import { basketFigures, basketRows, cartWeeks } from "./utils";

// Interfaces
import type { MeasureKey } from "../interfaces";

// Components
import Carousel from "../../../../components-dev/Carousel";
import Figures from "../components/Figures";
import PairCard from "../components/PairCard";
import WeekChart from "../components/WeekChart";
import CartSlide from "./components/CartSlide";

/** How big the carts are: each measure and the weeks on the left, and whether a deal brings a bigger one on the right. */
const Baskets = () => {
  const sums = useCartSums();
  const weeks = useCartWeeks();
  const { state } = useCartLoad();
  const names = useSideNames();
  const [picked, setPicked] = useState<MeasureKey>("spend");

  return (
    <div
      className="flex-1 min-h-[400px] flex flex-col text-content"
      data-help="baskets"
    >
      <Figures figures={basketFigures(sums, names, state)} />
      <div className="flex-1 min-h-0 flex gap-4 p-4">
        {/* Scrolls on a short window; the padding leaves room for the cards' shadows. Narrower under 1700px, so a laptop's carousel has room for the deal boxes. */}
        <div className="w-[286px] min-[1700px]:w-[360px] -m-2 p-2 flex-shrink-0 flex flex-col gap-4 overflow-y-auto thin-scrollbar">
          <PairCard
            title="Each basket"
            sub={`vs prior ${WEEKS} weeks`}
            helpAnchor="each-cart"
            picked={picked}
            onPick={setPicked}
            rows={basketRows(sums, state.prior)}
          />
          <WeekChart
            sub="baskets"
            metric="qty"
            weeks={{ now: cartWeeks(weeks.now), prior: cartWeeks(weeks.prior) }}
            prior={state.prior}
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
              body: <CartSlide measure={m} />,
            }))}
          />
        </div>
      </div>
    </div>
  );
};

export default Baskets;
