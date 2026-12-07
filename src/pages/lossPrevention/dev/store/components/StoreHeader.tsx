// Utils
import { severityHeaderBgClass } from "../../../../../utils/severity";

// Interfaces
import type { Grade } from "../../interfaces";

// Components
import { ArrowDownTrayIcon } from "@heroicons/react/20/solid";
import PopupTipButton from "../../../../../components-dev/PopupTipButton";

interface StoreHeaderProps {
  name: string;
  grade: Grade;
  /** The store it is compared with, while compare mode is on. */
  counterpartName: string | null;
  /** Opens the export; null while there is nothing to export. */
  onExport: (() => void) | null;
}

/** The store panel's title bar, tinted by the store's grade like Sales' (navy when ungraded); in compare mode its title names both stores, as Sales'. The export sits at its right. */
const StoreHeader = ({ name, grade, counterpartName, onExport }: StoreHeaderProps) => (
  <div
    className={`relative grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-3 flex-shrink-0 ${
      grade === "ungraded" ? "bg-brand_navy" : severityHeaderBgClass[grade]
    }`}
  >
    <span className="text-custom-white text-[14px] font-bold truncate">{name}</span>
    <span className="text-custom-white text-[14px] font-bold justify-self-center truncate">
      {counterpartName ? `${name} vs ${counterpartName}` : "Weekly LP Report"}
    </span>
    <span data-help="export" className="justify-self-end flex items-center">
      {onExport && (
        <PopupTipButton label="Export CSV" onClick={onExport}>
          <ArrowDownTrayIcon className="w-4 h-4" />
        </PopupTipButton>
      )}
    </span>
  </div>
);

export default StoreHeader;
