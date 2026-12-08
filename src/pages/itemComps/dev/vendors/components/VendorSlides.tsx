// Hooks
import { useState } from "react";
import { useItemCompsCtx } from "../../hooks";
import { usePlace, useSideNames, useStoreLabels } from "../../hooks/report";

// Redux
import { setNoWarehouse } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { CARD, SIDES } from "../../utils";
import { amount } from "../../utils/format";
import { combined, suppliersOf } from "../../utils/vendors";
import { slideNames } from "../utils";

// Interfaces
import type { VendorSums } from "../../interfaces";

// Components
import Carousel from "../../../../../components-dev/Carousel";
import Checkbox from "../../../../../components-dev/Checkbox";
import VendorTable from "./VendorTable";

interface VendorSlidesProps {
  vendors: VendorSums[];
  priorIn: boolean;
}

/** Every vendor by sales, then each list's own. */
const VendorSlides = ({ vendors, priorIn }: VendorSlidesProps) => {
  const { dispatch, searched, store, noWarehouse } = useItemCompsCtx();
  const slides = slideNames(useSideNames());
  const labels = useStoreLabels();
  const place = usePlace();
  const [at, setAt] = useState<number>(0);
  const total = combined(vendors).sales;

  return (
    <div className={`flex-1 min-w-0 overflow-hidden ${CARD}`}>
      <Carousel
        bare
        fill
        helpAnchor="vendor-slides"
        at={at}
        onAt={setAt}
        above={
          <div className="flex items-center gap-3 text-[12px]">
            <Checkbox
              checked={noWarehouse}
              onChange={(on) => dispatch(setNoWarehouse(on))}
              label="Leave out the warehouse"
            />
            <span className="flex-1 truncate text-right tabular-nums">
              {store ? labels[store] : searched?.group ? "Whole group" : place}{" "}
              | {amount(total, "sales")}
            </span>
          </div>
        }
        slides={[
          {
            label: "All vendors",
            body: (
              <VendorTable vendors={vendors} total={total} priorIn={priorIn} />
            ),
          },
          ...SIDES.map((side) => {
            const own = suppliersOf(vendors, side);
            return {
              label: slides[side],
              count: own.length,
              body: (
                <VendorTable
                  vendors={own}
                  total={total}
                  priorIn={priorIn}
                  side={side}
                />
              ),
            };
          }),
        ]}
      />
    </div>
  );
};

export default VendorSlides;
