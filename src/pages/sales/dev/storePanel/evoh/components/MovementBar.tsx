interface MovementBarProps {
  label: string;
  value: string;
  /** Percent of the track. */
  width: number;
  /** The bar's end, in its own colour. */
  gap?: { width: number; bar: string };
}

/** One bar of an opened item, with its amount at the end. */
const MovementBar = ({ label, value, width, gap }: MovementBarProps) => (
  <div className="grid grid-cols-[54px_minmax(0,1fr)_72px] items-center gap-2 mt-1.5 text-[12px]">
    <span>{label}</span>
    <span className="h-3 rounded-sm bg-fill_track overflow-hidden">
      <span className="flex h-full cc-bar-x">
        <span className="h-full bg-brand_navy" style={{ width: `${width}%` }} />
        {gap && <span className={`h-full ${gap.bar}`} style={{ width: `${gap.width}%` }} />}
      </span>
    </span>
    <span className="text-right font-semibold tabular-nums">{value}</span>
  </div>
);

export default MovementBar;
