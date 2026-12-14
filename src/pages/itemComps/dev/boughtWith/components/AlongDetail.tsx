// Hooks
import { useMemo, useState } from "react";
import {
  useAlongLoad,
  useCartStores,
  useCartSums,
  useCartWeeks,
  usePriorCartStores,
} from "../../hooks/carts";
import { useSideNames } from "../../hooks/report";

// Utils
import { CARD } from "../../utils";
import { WEEKS } from "../../utils/weeks";
import { alongIn, alongWeeks, itemFigures, shareText } from "../utils";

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
  const sums = useCartSums();
  const weeks = useCartWeeks();
  const stores = useCartStores();
  const before = usePriorCartStores();
  const { state } = useAlongLoad();
  const names = useSideNames();
  const [picked, setPicked] = useState<string>("By week");
  const byWeek = useMemo(
    () => ({
      now: alongWeeks(weeks.now, item.code),
      prior: alongWeeks(weeks.prior, item.code),
    }),
    [weeks, item.code],
  );
  const byStore = useMemo(
    () =>
      stores?.map((s) => {
        const then = before[s.key];
        return {
          key: s.key,
          ...alongIn(s.carts, s.along, item.code),
          prior: then ? alongIn(then.carts, then.along, item.code).share : null,
        };
      }),
    [stores, before, item.code],
  );
  const slides: Slide[] = [
    {
      label: "By week",
      body: (
        <div className="flex-1 min-h-[120px] flex flex-col text-[12px]">
          <ListLines
            weeks={byWeek}
            prior={state.prior}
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
            body: <AlongStores stores={byStore} prior={state.prior} />,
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
        <span className="whitespace-nowrap">vs prior {WEEKS} weeks</span>
      </div>
      <Figures figures={itemFigures(item, sums, names, state.prior)} />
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
