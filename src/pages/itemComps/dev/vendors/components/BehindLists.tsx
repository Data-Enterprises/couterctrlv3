// Utils
import { CARD, PAIR_COLS } from "../../utils";
import { WEEKS } from "../../utils/weeks";
import { supplierRows } from "../utils";

// Interfaces
import type { LoadState, VendorSums } from "../../interfaces";

// Components
import PairCells from "../../components/PairCells";
import PairHead from "../../components/PairHead";

interface BehindListsProps {
  vendors: VendorSums[];
  /** Whether the prior weeks are in, for the changes. */
  prior: LoadState;
}

/** One list's vendors added together against the other's. */
const BehindLists = ({ vendors, prior }: BehindListsProps) => (
  <div
    className={`flex-shrink-0 overflow-hidden ${CARD}`}
    data-help="behind-lists"
  >
    <div className="flex items-baseline gap-2 px-3.5 pt-2.5">
      <span className="text-[14px] font-bold">Behind each list</span>
      <span className="text-[12px]">vs prior {WEEKS} weeks</span>
    </div>
    <PairHead />
    {supplierRows(vendors, prior).map((r) => (
      <div
        key={r.key}
        className={`${PAIR_COLS} h-[45px] text-[13px] border-b border-line_hair last:border-b-0`}
      >
        <PairCells row={r} />
      </div>
    ))}
  </div>
);

export default BehindLists;
