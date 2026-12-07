interface ChoiceChipsProps {
  options: { id: string; label: string }[];
  on: (id: string) => boolean;
  onPick: (id: string) => void;
}

/** A preset's choices under its row: one chip each, navy when it is on. */
const ChoiceChips = ({ options, on, onPick }: ChoiceChipsProps) => (
  <div className="flex gap-1.5 flex-wrap pl-7 mt-1.5">
    {options.map(({ id, label }) => (
      <button
        key={id}
        type="button"
        aria-pressed={on(id)}
        onClick={() => onPick(id)}
        className={`px-2 py-0.5 rounded-full text-[11px] font-medium border transition-colors ${
          on(id) ? "bg-brand_navy border-brand_navy text-custom-white" : "bg-custom-white border-line_field text-content"
        }`}
      >
        {label}
      </button>
    ))}
  </div>
);

export default ChoiceChips;
