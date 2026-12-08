// Hooks
import { useMemo, useState } from "react";
import { useCarts } from "../../hooks/receipts";
import { useSideNames } from "../../hooks/report";

// Utils
import { CARD } from "../../utils";
import { WEEKS } from "../../utils/weeks";
import { alongIn, itemFigures, shareText } from "../utils";

// Interfaces
import type { Slide } from "../../../../../components-dev/interfaces";
import type { AlongItem } from "../../interfaces";

// Components
import Carousel from "../../../../../components-dev/Carousel";
import Figures from "../../components/Figures";
import ListLines from "../../components/ListLines";
import AlongStores from "./AlongStores";

interface AlongDetailProps {
  item: AlongItem;
}

/** The open item: its share of each list's carts, then the same by week, and on a whole group by store. It keeps its slide from item to item. */
const AlongDetail = ({ item }: AlongDetailProps) => {
  const { sums, weeks, stores } = useCarts();
  const names = useSideNames();
  const [picked, setPicked] = useState<string>("By week");
  const byWeek = useMemo(
    () =>
      weeks.map(({ days, parts }) => ({
        days,
        values: parts ? alongIn(parts, item.code).share : { A: null, B: null },
      })),
    [weeks, item.code],
  );
  const byStore = useMemo(
    () => stores?.map((s) => ({ key: s.key, ...alongIn(s.parts, item.code) })),
    [stores, item.code],
  );
  const slides: Slide[] = [
    {
      label: "By week",
      body: (
        <div className="flex-1 min-h-[120px] flex flex-col text-[12px]">
          {/* Only the last weeks' receipts are read. */}
          <ListLines
            weeks={{ now: byWeek, prior: [] }}
            prior="in"
            what="Share of baskets"
            show={shareText}
            tick={(v) => `${Number(v.toFixed(2))}%`}
          />
        </div>
      ),
    },
    ...(byStore
      ? [
          {
            label: "By store",
            count: byStore.length,
            body: <AlongStores stores={byStore} />,
          },
        ]
      : []),
  ];
  const at = Math.max(
    0,
    slides.findIndex((s) => s.label === picked),
  );

  return (
    <div
      className={`flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden ${CARD}`}
      data-help="along-item"
    >
      <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b border-line_hair flex-shrink-0 text-[12px]">
        <span className="truncate text-[16px] font-bold" title={item.name}>
          {item.name}
        </span>
        <span className="tabular-nums">{item.code}</span>
        <div className="flex-1" />
        <span className="whitespace-nowrap">Last {WEEKS} weeks</span>
      </div>
      <Figures figures={itemFigures(item, sums, names)} />
      <div className="flex-1 min-h-0">
        <Carousel
          bare
          fill
          helpAnchor="along-slides"
          slides={slides}
          at={at}
          onAt={(i) => setPicked(slides[i].label)}
        />
      </div>
    </div>
  );
};

export default AlongDetail;
