// Hooks
import { useEffect, useState } from "react";

// Components
import ColFilter from "../../../../../../components-dev/filters/ColFilterPopover";
import MultiSelectFilter from "../../../../../../components-dev/filters/MultiSelectFilter";

interface DeptColHeadProps {
  options: { label: string; value: string }[];
  /** The sub depts applied; none means all of them. */
  values: string[];
  onApply: (next: string[]) => void;
}

/** The Sub dept heading, which filters by any number of them. */
const DeptColHead = ({ options, values, onApply }: DeptColHeadProps) => {
  const [draft, setDraft] = useState<string[]>(values);
  useEffect(() => setDraft(values), [values]);

  return (
    <ColFilter
      label="Sub dept"
      active={values.length > 0}
      activeValue={
        values.length > 1 ? `${values.length} picked` : values[0]
      }
      onApply={() => onApply(draft)}
      onClear={() => {
        setDraft([]);
        onApply([]);
      }}
    >
      <MultiSelectFilter
        options={options}
        values={draft}
        onChange={setDraft}
        placeholder="All sub depts"
        noun="sub depts"
        className="w-[200px]"
      />
    </ColFilter>
  );
};

export default DeptColHead;
