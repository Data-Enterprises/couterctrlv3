// Hooks
import { useEffect, useState } from "react";

// Components
import ColFilter from "../../../../../../components-dev/filters/ColFilterPopover";
import { colInputStyle } from "../../../../../../components-dev/filters/colFilterStyles";

interface TextColHeadProps {
  label: string;
  /** The applied filter; empty when the column isn't filtering. */
  value: string;
  placeholder: string;
  onApply: (next: string) => void;
}

/** A column heading that filters by what is typed in it. */
const TextColHead = ({ label, value, placeholder, onApply }: TextColHeadProps) => {
  const [draft, setDraft] = useState<string>(value);
  useEffect(() => setDraft(value), [value]);

  return (
    <ColFilter
      label={label}
      active={value !== ""}
      activeValue={value || undefined}
      onApply={() => onApply(draft.trim())}
      onClear={() => {
        setDraft("");
        onApply("");
      }}
    >
      <input
        autoFocus
        style={colInputStyle}
        placeholder={placeholder}
        aria-label={placeholder}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
      />
    </ColFilter>
  );
};

export default TextColHead;
