// Hooks
import { useMemo } from "react";
import { useAppDispatch } from "../../../../../hooks";
import { useLossPreventionCtx } from "../../hooks";

// Redux
import { setTypeFilter } from "../../../../../features/dev/devLossPreventionSlice";

// Utils
import { ALL_TYPES, exceptionTypesOf } from "../../utils/lines";

interface TypePickerProps {
  /** Runs after a single type is picked, to keep the store panel on the same type. */
  onPickType: (type: string) => void;
}

/** The store list header's exception type picker: every type together, or one. Every figure on the page follows it. */
const TypePicker = ({ onPickType }: TypePickerProps) => {
  const ctx = useLossPreventionCtx();
  const dispatch = useAppDispatch();
  const types = useMemo(() => exceptionTypesOf(ctx.saleTypes), [ctx.saleTypes]);

  return (
    <select
      data-help="type-picker"
      aria-label="Exception type"
      value={ctx.typeFilter}
      onChange={(e) => {
        dispatch(setTypeFilter(e.target.value));
        if (e.target.value !== ALL_TYPES) onPickType(e.target.value);
      }}
      className="h-[22px] max-w-[132px] px-1 text-[11px] font-medium rounded border border-custom-white/20 bg-brand_navy text-custom-white flex-shrink-0"
    >
      <option value={ALL_TYPES}>All exceptions</option>
      {types.map((t) => (
        <option key={t} value={t}>
          {t}
        </option>
      ))}
    </select>
  );
};

export default TypePicker;
