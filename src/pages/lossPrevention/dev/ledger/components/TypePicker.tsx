// Hooks
import { useMemo } from "react";
import { useAppDispatch } from "../../../../../hooks";
import { useLossPreventionCtx } from "../../hooks";

// Redux
import { setTypeFilter } from "../../../../../features/dev/devLossPreventionSlice";

// Utils
import { exceptionTypesOf, ALL_TYPES } from "../../utils/lines";

// Components
import SelectFilter from "../../../../../components-dev/filters/SelectFilter";

/** The store list header's exception type picker: every type together, or one. Every figure on the page follows it. */
const TypePicker = () => {
  const ctx = useLossPreventionCtx();
  const dispatch = useAppDispatch();
  const types = useMemo(() => exceptionTypesOf(ctx.saleTypes), [ctx.saleTypes]);

  return (
    <div data-help="type-picker" className="flex-shrink-0">
      <SelectFilter
        options={types.map((t) => ({ label: t, value: t }))}
        value={ctx.typeFilter === ALL_TYPES ? "" : ctx.typeFilter}
        onChange={(v) => dispatch(setTypeFilter(v || ALL_TYPES))}
        placeholder="All exceptions"
        className="w-[132px]"
      />
    </div>
  );
};

export default TypePicker;
