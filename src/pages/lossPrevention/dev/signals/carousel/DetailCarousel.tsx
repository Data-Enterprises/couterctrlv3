// Hooks
import { useMemo } from "react";
import { useAppDispatch } from "../../../../../hooks";
import { useLossPreventionCtx } from "../../hooks";

// Redux
import { setSlide, type LpMetric, type LpSubject } from "../../../../../features/dev/devLossPreventionSlice";

// Utils
import { hourBars } from "../../utils/hours";
import { dayBars } from "../../utils/days";
import { itemRows } from "../../utils/rows";
import { ITEMS_SHOWN, shareBars, SLIDE_LABEL, SLIDES, typeBars } from "../utils";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { Slide } from "../../../../../components-dev/interfaces";

// Components
import Carousel from "../../../../../components-dev/Carousel";
import BarsSlide from "./components/BarsSlide";
import ItemsSlide from "./components/ItemsSlide";
import ShareSlide from "./components/ShareSlide";
import TypesSlide from "./components/TypesSlide";

interface DetailCarouselProps {
  subject: LpSubject;
  week: ExceptionLine[];
  usual: ExceptionLine[];
  metric: LpMetric;
  threshold: number;
  onShowItems: () => void;
}

/** The carousel under a cashier's, lane's or hour's finding: Types, By day, By hour, the other subject, Items. It keeps its place per subject. */
const DetailCarousel = ({ subject, week, usual, metric, threshold, onShowItems }: DetailCarouselProps) => {
  const dispatch = useAppDispatch();
  const { slideBySubject, params } = useLossPreventionCtx();
  const order = SLIDES[subject];
  const items = useMemo(() => itemRows(week, usual), [week, usual]);

  const slides: Slide[] = useMemo(
    () =>
      order.map((id) => ({
        label: SLIDE_LABEL[id],
        count: id === "items" ? items.length : undefined,
        tabAction:
          id === "items" && items.length > ITEMS_SHOWN ? (
            <button onClick={onShowItems} className="cc-btn-outline text-[11.5px] px-2.5 py-1 whitespace-nowrap">
              Show all {items.length} items &rsaquo;
            </button>
          ) : undefined,
        body:
          id === "types" ? (
            <TypesSlide bars={typeBars(week, usual, metric)} metric={metric} threshold={threshold} />
          ) : id === "day" ? (
            <BarsSlide bars={dayBars(week, usual, params.lpStart, metric)} metric={metric} threshold={threshold} showValues />
          ) : id === "hour" ? (
            <BarsSlide
              bars={hourBars(week, usual, metric).map((b) => ({ key: String(b.hour), label: b.label, now: b.now, usual: b.usual }))}
              metric={metric}
              threshold={threshold}
            />
          ) : id === "lanes" ? (
            <ShareSlide rows={shareBars(week, usual, "lane")} title="Lane" />
          ) : id === "cashiers" ? (
            <ShareSlide rows={shareBars(week, usual, "cashier")} title="Cashier" />
          ) : (
            <ItemsSlide items={items} />
          ),
      })),
    [order, items, week, usual, metric, threshold, params.lpStart, onShowItems],
  );

  const at = Math.max(0, order.indexOf(slideBySubject[subject] as (typeof order)[number]));
  return (
    <Carousel slides={slides} at={at} onAt={(i) => dispatch(setSlide({ subject, slide: order[i] }))} fill bare />
  );
};

export default DetailCarousel;
