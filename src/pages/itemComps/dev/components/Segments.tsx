interface SegmentsProps<V extends string> {
  /** What is being switched, for screen readers. */
  label: string;
  options: { value: V; label: string }[];
  value: V;
  onPick: (value: V) => void;
}

/** A small switch in a card's heading. */
const Segments = <V extends string>({
  label,
  options,
  value,
  onPick,
}: SegmentsProps<V>) => (
  <div
    role="group"
    aria-label={label}
    className="flex min-w-0 p-0.5 rounded-md bg-fill_track"
  >
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        aria-pressed={o.value === value}
        onClick={() => onPick(o.value)}
        className={`min-w-0 truncate h-[22px] px-2 rounded text-[11px] font-semibold text-content transition-colors ${
          o.value === value
            ? "bg-custom-white shadow-sm"
            : "hover:bg-custom-white/50"
        }`}
      >
        {o.label}
      </button>
    ))}
  </div>
);

export default Segments;
