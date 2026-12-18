interface MovementColumnProps {
  label: string;
  value: string;
  /** Percent of the track. */
  height: number;
  /** The column's top, in its own colour: what sold past what came in. */
  over?: { height: number; bar: string };
}

/** One standing column, its amount on top and its name under it. */
const MovementColumn = ({ label, value, height, over }: MovementColumnProps) => (
  <div className="flex-1 min-w-0 flex flex-col items-center">
    <span className="text-[14px] leading-5 font-bold whitespace-nowrap tabular-nums">{value}</span>
    <span className="w-[54px] h-[104px] mt-[3px] rounded-t-[3px] overflow-hidden bg-fill_track">
      <span className="h-full flex flex-col justify-end origin-bottom animate-grow-y motion-reduce:animate-none">
        {over && <span className={over.bar} style={{ height: `${over.height}%` }} />}
        <span className="bg-brand_navy" style={{ height: `${height}%` }} />
      </span>
    </span>
    <span className="mt-1 text-[12px]">{label}</span>
  </div>
);

export default MovementColumn;
