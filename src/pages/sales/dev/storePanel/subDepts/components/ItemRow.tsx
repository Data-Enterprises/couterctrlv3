// Hooks
import { useSalesCtx } from "../../../hooks";

// Utils
import { DEPT_RING_KEY, DEPT_RING_NOTE } from "../../../../../../utils/departmentRings";
import { ITEM_LINE } from "../utils";

// Interfaces
import type { MouseEvent } from "react";
import type { GradedItem } from "../interfaces";

// Components
import SeverityBadge from "../../../../../../components-dev/SeverityBadge";
import Cell from "./Cell";
import ItemMovement from "./ItemMovement";

interface ItemRowProps {
  item: GradedItem;
  open: boolean;
  onToggle: () => void;
  /** Right-click: the UPC menu. */
  onMenu: (e: MouseEvent) => void;
}

/** One item: TY, LW and LY. A click opens its unit movement under it, a second
 *  closes it. The department's own sales have no item to open. */
const ItemRow = ({ item, open, onToggle, onMenu }: ItemRowProps) => {
  const { gradingMetric } = useSalesCtx();
  const isQty = gradingMetric === "qty";
  const isRing = item.productCode === DEPT_RING_KEY;

  const line = (
    <>
      <SeverityBadge severity={item.sev} showBackground={false} />
      <div className="min-w-0 flex-1">
        <span className="text-[13px] font-medium text-content truncate block">
          {item.desc}
        </span>
        <span className="text-[11px] text-content block">
          {isRing ? DEPT_RING_NOTE : item.upc}
        </span>
      </div>
      <div className="flex items-start gap-[14px]">
        {/* An item that did not sell this week has no TY figure at all. */}
        {item.hasTY === false ? (
          <div className="flex-shrink-0 pl-2.5" style={{ width: 64 }}>
            <div className="text-[13px] font-semibold text-content">
              —
            </div>
            <div className="text-[10px] text-content"></div>
          </div>
        ) : (
          <Cell
            net={item.tyNet}
            qty={item.tyQty}
            isQty={isQty}
            className="pl-2.5"
          />
        )}
        <Cell net={item.lwNet} qty={item.lwQty} isQty={isQty} />
        <Cell net={item.lyNet} qty={item.lyQty} isQty={isQty} />
      </div>
    </>
  );

  return (
    <div
      className="border-b border-b-brand_navy/15 last:border-0"
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onMenu(e);
      }}
    >
      <div className={`border-l-2 ${open ? "cc-row-selected" : "border-transparent"}`}>
        {isRing ? (
          <div className={ITEM_LINE}>{line}</div>
        ) : (
          <button
            type="button"
            aria-expanded={open}
            onClick={onToggle}
            className={`${ITEM_LINE} ${open ? "" : "hover:bg-fill_soft"}`}
          >
            {line}
          </button>
        )}
        {open && !isRing && <ItemMovement code={item.productCode} />}
      </div>
    </div>
  );
};

export default ItemRow;
