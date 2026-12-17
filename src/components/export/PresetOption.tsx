// Utils
import { PICKED_ROW } from "./utils";

// Interfaces
import type { ReactNode } from "react";

// Components
import PickBox from "./components/PickBox";

interface PresetOptionProps {
  label: string;
  description: ReactNode;
  /** How big it is or what one row of it is, at the right: "196 rows", "Per cashier". */
  note?: string;
  checked: boolean;
  onToggle: () => void;
  /** Nothing to export in it; its description says why. */
  disabled?: boolean;
  /** Only one in the group can be picked. */
  radio?: boolean;
  /** Its own options, such as grades or dates: shown once it is picked. */
  children?: ReactNode;
}

/** One dataset in an export window: its box, name, what it holds and its size, with its own options under it once it is picked. */
const PresetOption = ({ label, description, note, checked, onToggle, disabled = false, radio = false, children }: PresetOptionProps) => (
  <div className={checked ? PICKED_ROW : ""}>
    <label
      className={`flex items-center gap-3 px-3.5 py-3 ${
        disabled ? "opacity-50 cursor-not-allowed" : checked ? "cursor-pointer" : "cursor-pointer hover:bg-fill_soft"
      }`}
    >
      <PickBox checked={checked} onChange={onToggle} disabled={disabled} radio={radio} />
      <span className="flex-1 min-w-0">
        <span className="block text-[14px] leading-tight font-semibold text-content">{label}</span>
        <span className="block text-[12.5px] leading-snug text-brand_slate mt-0.5">{description}</span>
      </span>
      {note && (
        <span className="font-mono uppercase tracking-[0.04em] font-semibold text-[10.5px] text-brand_slate whitespace-nowrap flex-shrink-0">
          {note}
        </span>
      )}
    </label>
    {checked && children && <div className="pl-[42px] pr-3.5 pb-3 space-y-2.5">{children}</div>}
  </div>
);

export default PresetOption;
