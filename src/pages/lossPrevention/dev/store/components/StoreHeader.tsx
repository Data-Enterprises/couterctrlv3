// Utils
import { severityHeaderBgClass } from "../../../../../utils/severity";

// Interfaces
import type { Grade } from "../../interfaces";

interface StoreHeaderProps {
  name: string;
  grade: Grade;
}

/** The store panel's title bar, tinted by the store's grade like Sales' (navy when ungraded). */
const StoreHeader = ({ name, grade }: StoreHeaderProps) => (
  <div
    className={`relative grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-3 flex-shrink-0 ${
      grade === "ungraded" ? "bg-brand_navy" : severityHeaderBgClass[grade]
    }`}
  >
    <span className="text-custom-white text-[14px] font-bold truncate">{name}</span>
    <span className="text-custom-white text-[14px] font-bold">Weekly LP Report</span>
    <span />
  </div>
);

export default StoreHeader;
