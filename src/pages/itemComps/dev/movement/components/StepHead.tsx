// Hooks
import { useToast } from "../../../../../components/toasts/hooks/useToast";
import { useSideNames } from "../../hooks/report";

// Utils
import { copyToClipboard } from "../../../../../components-dev/utils";
import { SIDES } from "../../utils";
import { plural } from "../../utils/lists";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";
import type { CompItem } from "../../interfaces";

interface StepHeadProps {
  /** The items of the step showing. */
  items: CompItem[];
}

/** Over the items: how many are in each list, and a button for each list's UPCs. */
const StepHead = ({ items }: StepHeadProps) => {
  const names = useSideNames();
  const toast = useToast();
  const count = (side: Side) => items.filter((i) => i.side === side).length;
  const copy = (side: Side) => {
    const codes = items.filter((i) => i.side === side).map((i) => i.code);
    copyToClipboard(codes).then(
      () => toast.success(`${plural(codes.length, "UPC")} copied`),
      () => toast.error("The UPCs couldn't be copied"),
    );
  };

  return (
    <div className="flex items-center gap-2 text-[12px]">
      <span className="flex-1 truncate">
        {names.A} {count("A")} | {names.B} {count("B")} items
      </span>
      {SIDES.map((side) => (
        <button
          key={side}
          type="button"
          disabled={!count(side)}
          onClick={() => copy(side)}
          className="cc-btn-outline max-w-[160px] truncate rounded-md px-2.5 py-1 text-[12px] disabled:opacity-40"
        >
          Copy {names[side]} UPCs
        </button>
      ))}
    </div>
  );
};

export default StepHead;
