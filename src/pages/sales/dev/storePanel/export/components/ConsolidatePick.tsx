interface ConsolidatePickProps {
  /** What will download. */
  summary: string;
  on: boolean;
  onChange: (on: boolean) => void;
}

/** With several lists ticked: what will download, and whether as one file. */
const ConsolidatePick = ({ summary, on, onChange }: ConsolidatePickProps) => (
  <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
    {summary}
    <label className="flex items-center gap-1.5 cursor-pointer">
      <input
        type="checkbox"
        checked={on}
        onChange={(e) => onChange(e.target.checked)}
        className="cc-checkbox"
      />
      Consolidate into one file
    </label>
  </span>
);

export default ConsolidatePick;
