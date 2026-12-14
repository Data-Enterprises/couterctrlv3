// Hooks
import { useState } from "react";

// Interfaces
import type { Slide } from "../../../../../components-dev/interfaces";
import type { ByPeriod, DealItem } from "../../interfaces";
import type { DealStore, DealWeek } from "../interfaces";

// Components
import Carousel from "../../../../../components-dev/Carousel";
import PriceSlide from "./PriceSlide";
import StoreSlide from "./StoreSlide";
import WeekSlide from "./WeekSlide";

interface DealCarouselProps {
  item: DealItem;
  weeks: ByPeriod<DealWeek[]>;
  /** Null when one store is showing. */
  stores: ByPeriod<DealStore[]> | null;
}

/** The open item by week, by price, and on a whole group by store. It keeps its place from item to item. */
const DealCarousel = ({ item, weeks, stores }: DealCarouselProps) => {
  const [picked, setPicked] = useState<string>("By week");
  const slides: Slide[] = [
    { label: "By week", body: <WeekSlide weeks={weeks} side={item.side} /> },
    { label: "By price", body: <PriceSlide item={item} /> },
    ...(stores
      ? [
          {
            label: "By store",
            count: stores.now.length,
            body: <StoreSlide stores={stores} side={item.side} />,
          },
        ]
      : []),
  ];
  const at = Math.max(
    0,
    slides.findIndex((s) => s.label === picked),
  );

  return (
    <Carousel
      bare
      fill
      helpAnchor="deal-slides"
      slides={slides}
      at={at}
      onAt={(i) => setPicked(slides[i].label)}
    />
  );
};

export default DealCarousel;
