interface BasketChipProps {
  label: string;
  count: number;
  on: boolean;
  onPick: () => void;
}

/** One of the window's filters, with how many baskets it holds. */
const BasketChip = ({ label, count, on, onPick }: BasketChipProps) => (
  <button
    type="button"
    aria-pressed={on}
    onClick={onPick}
    className={`cc-chip-btn rounded-full border text-[12px] ${
      on
        ? "bg-brand_navy border-brand_navy text-custom-white"
        : "bg-custom-white border-line_field text-content hover:bg-fill_soft"
    }`}
  >
    {label} {count.toLocaleString("en-US")}
  </button>
);

export default BasketChip;
