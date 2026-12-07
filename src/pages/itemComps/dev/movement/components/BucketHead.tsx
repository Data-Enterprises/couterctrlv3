// Hooks
import { useToast } from "../../../../../components/toasts/hooks/useToast";

// Utils
import { copyToClipboard } from "../../../../../components-dev/utils";
import { SIDES } from "../../utils";
import { plural } from "../../utils/lists";
import { bucketLine, ITEM_COLS } from "../utils";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { Bucket, CompItem } from "../../interfaces";

interface BucketHeadProps {
  bucket: Bucket;
  items: CompItem[];
  weeks: number;
  names: Record<Side, string>;
}

/** What the open tab lists, a copy button for each list's UPCs, and the columns. */
const BucketHead = ({ bucket, items, weeks, names }: BucketHeadProps) => {
  const toast = useToast();
  const copy = (side: Side) => {
    const codes = items.filter((i) => i.side === side).map((i) => i.code);
    copyToClipboard(codes).then(
      () => toast.success(`${plural(codes.length, "UPC")} copied`),
      () => toast.error("The UPCs couldn't be copied"),
    );
  };

  return (
    <>
      <div className="flex items-center gap-1.5 pb-2">
        <span className="flex-1 text-[13px] font-semibold text-content">{bucketLine(bucket, items.length, weeks)}</span>
        {SIDES.map((side) => (
          <button
            key={side}
            type="button"
            disabled={!items.some((i) => i.side === side)}
            onClick={() => copy(side)}
            className="cc-btn-outline px-2.5 py-0.5 text-[11px] text-content disabled:opacity-40"
          >
            Copy {names[side]} UPCs
          </button>
        ))}
      </div>
      <div className={`${ITEM_COLS} h-[26px] rounded-md bg-fill_soft cc-caps text-[10px]`}>
        <span />
        <span>Item</span>
        <span>UPC</span>
        <span className="text-right">Last {weeks} weeks</span>
        <span className="text-right">{bucket === "lyOnly" ? "Last year" : `Prior ${weeks} weeks`}</span>
        <span className="text-right">Change</span>
      </div>
    </>
  );
};

export default BucketHead;
