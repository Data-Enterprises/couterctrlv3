// Hooks
import { usePairCodes, useSideNames } from "../../hooks/report";

// Utils
import { plural } from "../../utils/lists";

// Interfaces
import type { Side } from "../../../../../components-dev/compare/interfaces";

// Components
import ListBadge from "../../../../../components-dev/compare/ListBadge";

interface ListPillProps {
  side: Side;
}

/** One list being compared: its letter, name and how many items. */
const ListPill = ({ side }: ListPillProps) => {
  const codes = usePairCodes();
  const names = useSideNames();
  return (
    <span className="flex items-center gap-2 min-w-0 h-[30px] pl-1.5 pr-3 rounded-full bg-custom-white text-content whitespace-nowrap">
      <ListBadge side={side} />
      <span className="truncate text-[13px] font-semibold" title={names[side]}>
        {names[side]}
      </span>
      <span className="text-[12px]">{plural(codes[side].size, "item")}</span>
    </span>
  );
};

export default ListPill;
