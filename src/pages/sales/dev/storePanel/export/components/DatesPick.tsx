interface DatesPickProps {
  /** The dataset the dates are for, named to screen readers. */
  dataset: string;
  from: string;
  to: string;
  onFrom: (date: string) => void;
  onTo: (date: string) => void;
  onThisWeek: () => void;
}

/** A dataset's own From and To dates, with a This week shortcut. */
const DatesPick = ({ dataset, from, to, onFrom, onTo, onThisWeek }: DatesPickProps) => (
  <div className="flex items-center gap-2 flex-wrap text-[12px] font-semibold text-brand_slate">
    <label className="flex items-center gap-1.5">
      From
      <input
        type="date"
        aria-label={`${dataset} from`}
        value={from}
        max={to}
        onChange={(e) => onFrom(e.target.value)}
        className="h-[30px] text-[12.5px] font-normal px-2 rounded-md border border-line_field text-content bg-custom-white"
      />
    </label>
    <label className="flex items-center gap-1.5">
      to
      <input
        type="date"
        aria-label={`${dataset} to`}
        value={to}
        min={from}
        onChange={(e) => onTo(e.target.value)}
        className="h-[30px] text-[12.5px] font-normal px-2 rounded-md border border-line_field text-content bg-custom-white"
      />
    </label>
    <button type="button" onClick={onThisWeek} className="text-[12.5px] text-brand_navy underline underline-offset-2 hover:text-brand_navy_hover">
      This week
    </button>
  </div>
);

export default DatesPick;
