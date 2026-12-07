// Hooks
import { useState } from "react";
import { useItemCompsCtx } from "../hooks";
import { useReport, useSideNames, useWeekLoad } from "../hooks/report";

// Utils
import { SIDES } from "../utils";
import { BUCKETS, bridgeOf, bridgeScale, bucketItems } from "./utils";

// Interfaces
import type { Bucket } from "../interfaces";

// Components
import Carousel from "../../../../components-dev/Carousel";
import EmptyPrompt from "../../../../components-dev/EmptyPrompt";
import SkeletonRows from "../../../../components-dev/skeleton/SkeletonRows";
import Bridge from "./components/Bridge";
import BucketHead from "./components/BucketHead";
import BucketSlide from "./components/BucketSlide";
import WeekCards from "./components/WeekCards";

/** Who is winning and why: each week, how each list got here from the weeks before, and the items behind each step. */
const Movement = () => {
  const { metric, weeks } = useItemCompsCtx();
  const [bucket, setBucket] = useState<Bucket>("more");
  const { items } = useReport();
  const { state } = useWeekLoad();
  const names = useSideNames();

  if (state.now === "loading") return <SkeletonRows label="Loading the weeks" rows={10} figures={3} />;
  if (state.now === "failed")
    return (
      <div className="flex-1 min-h-0 p-4">
        <EmptyPrompt title="No totals yet" description="Retry the weeks that didn't load" />
      </div>
    );
  if (!items.length && state.prior === "in" && state.ly === "in")
    return (
      <div className="flex-1 min-h-0 p-4">
        <EmptyPrompt title="No sales" description="Neither list sold here in these weeks, the weeks before or last year" />
      </div>
    );

  const bridges = { A: bridgeOf(items, "A", metric), B: bridgeOf(items, "B", metric) };
  const scale = bridgeScale([bridges.A, bridges.B]);
  const open = bucketItems(items, bucket, metric);
  // Sorting an item needs the weeks before, and last year too for the last tab.
  const ready = (b: Bucket) => state.prior === "in" && (b !== "lyOnly" || state.ly === "in");

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <WeekCards />
      <div className="grid grid-cols-2 divide-x divide-line_hair border-b border-line_hair flex-shrink-0" data-help="bridges">
        {SIDES.map((side) => (
          <Bridge key={side} side={side} name={names[side]} sums={bridges[side]} scale={scale} state={state.prior} picked={bucket} onPick={setBucket} />
        ))}
      </div>
      <div className="flex-1 min-h-0">
        <Carousel
          bare
          fill
          helpAnchor="movers"
          at={BUCKETS.findIndex((b) => b.key === bucket)}
          onAt={(i) => setBucket(BUCKETS[i].key)}
          above={ready(bucket) ? <BucketHead bucket={bucket} items={open} weeks={weeks} names={names} /> : null}
          slides={BUCKETS.map((b) => {
            const rows = ready(b.key) ? bucketItems(items, b.key, metric) : [];
            return {
              label: b.tab,
              count: ready(b.key) ? rows.length : undefined,
              body: <BucketSlide bucket={b.key} items={rows} ready={ready(b.key)} />,
            };
          })}
        />
      </div>
    </div>
  );
};

export default Movement;
