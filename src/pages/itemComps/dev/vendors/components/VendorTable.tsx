// Hooks
import { useState } from "react";
import { useItemCompsCtx } from "../../hooks";
import { useStoreLabels } from "../../hooks/report";

// Redux
import { setNoWarehouse, toggleVendorPick } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { CARD, TABLE_HEAD } from "../../utils";
import { amount } from "../../utils/format";
import { WEEKS } from "../../utils/weeks";
import { combined, VENDOR_COLS, vendorRows } from "../utils";

// Interfaces
import type { VendorSums } from "../interfaces";

// Components
import Checkbox from "../../../../../components-dev/Checkbox";
import Segments from "../../components/Segments";
import CombinedVendors from "./CombinedVendors";
import VendorRow from "./VendorRow";

interface VendorTableProps {
  vendors: VendorSums[];
  priorIn: boolean;
}

/** Vendors by sales. Tick several to see them as one. */
const VendorTable = ({ vendors, priorIn }: VendorTableProps) => {
  const { dispatch, searched, store, noWarehouse, vendorPicks } = useItemCompsCtx();
  const labels = useStoreLabels();
  const [view, setView] = useState<"all" | "lists">("all");
  const [every, setEvery] = useState<boolean>(false);

  const counted = vendors.filter((v) => !noWarehouse || v.kind !== "warehouse");
  const total = combined(counted).sales;
  const { shown, rest, unnamed } = vendorRows(view === "lists" ? counted.filter((v) => v.lists.length) : counted, every);
  const top = Math.max(1, ...shown.map((v) => v.sales));
  const row = { total, top, priorIn };

  return (
    <div className={`m-4 flex-1 min-h-[260px] flex flex-col overflow-hidden ${CARD}`}>
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 px-3.5 py-2.5 text-[12px] flex-shrink-0">
        <span className="text-[14px] font-bold">Vendors by sales</span>
        <Segments
          label="Which vendors"
          options={[
            { value: "all", label: "All vendors" },
            { value: "lists", label: "Your lists only" },
          ]}
          value={view}
          onPick={setView}
        />
        <Checkbox checked={noWarehouse} onChange={(on) => dispatch(setNoWarehouse(on))} label="Leave out the warehouse" />
        <div className="flex-1" />
        <span>
          {store ? labels[store] : searched?.group ? "Whole group" : searched?.name} | {amount(total, "sales")} | last {WEEKS} weeks
        </span>
      </div>
      <CombinedVendors vendors={counted.filter((v) => vendorPicks.includes(v.key))} total={total} priorIn={priorIn} />
      <div className={`${VENDOR_COLS} py-1.5 mx-3.5 flex-shrink-0 ${TABLE_HEAD}`}>
        <span />
        <span>Vendor</span>
        <span>Lists</span>
        <span>Sales</span>
        <span className="text-right">Share</span>
        <span className="text-right">Vs prior</span>
        <span className="text-right">Margin</span>
      </div>
      <div className="cc-scroll px-3.5 pb-2">
        {shown.map((v) => (
          <VendorRow key={v.key} vendor={v} {...row} picked={vendorPicks.includes(v.key)} onToggle={() => dispatch(toggleVendorPick(v.key))} />
        ))}
        {rest.length > 0 && <VendorRow vendor={{ ...combined(rest), name: `${rest.length} other vendors`, lists: [] }} {...row} onOpen={() => setEvery(true)} />}
        {unnamed && <VendorRow vendor={unnamed} {...row} />}
        {!shown.length && !unnamed && <p className="px-2 py-2.5 text-[12px]">No vendor sales in these weeks.</p>}
      </div>
    </div>
  );
};

export default VendorTable;
