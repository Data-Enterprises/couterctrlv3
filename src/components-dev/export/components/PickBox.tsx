interface PickBoxProps {
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  /** Only one in the list can be picked. */
  radio?: boolean;
  /** A size down, for the tick lists. */
  small?: boolean;
}

/** An export window's checkbox or radio, navy when it is on. */
const PickBox = ({ checked, onChange, disabled = false, radio = false, small = false }: PickBoxProps) => (
  <input
    type={radio ? "radio" : "checkbox"}
    checked={checked}
    disabled={disabled}
    onChange={onChange}
    className={`${small ? "h-[15px] w-[15px]" : "h-4 w-4"} ${
      radio ? "rounded-full" : "rounded"
    } bg-custom-white border-brand_slate_2 text-brand_navy checked:bg-brand_navy focus:ring-brand_navy/40 cursor-[inherit] flex-shrink-0`}
  />
);

export default PickBox;
