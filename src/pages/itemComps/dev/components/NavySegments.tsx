interface NavySegmentsProps<V extends string | number> {
  /** What is being switched, for screen readers. */
  label: string;
  helpAnchor?: string;
  options: { value: V; label: string }[];
  value: V;
  onPick: (value: V) => void;
}

/** A small switch in a navy header, as Sales' Sales | Qty. */
const NavySegments = <V extends string | number>({
  label,
  helpAnchor,
  options,
  value,
  onPick,
}: NavySegmentsProps<V>) => (
  <div
    role="group"
    aria-label={label}
    data-help={helpAnchor}
    className="flex items-center h-[22px] flex-shrink-0 rounded overflow-hidden"
  >
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        aria-pressed={o.value === value}
        onClick={() => onPick(o.value)}
        className={`h-full px-2.5 text-[10px] text-custom-white font-medium transition-colors ${
          o.value === value ? "bg-custom-white/20" : "bg-custom-white/[0.07]"
        }`}
      >
        {o.label}
      </button>
    ))}
  </div>
);

export default NavySegments;
