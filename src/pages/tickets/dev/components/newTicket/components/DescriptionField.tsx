interface DescriptionFieldProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
  /** Sits under the box. */
  hint?: string;
}

/** A new ticket's description box, dressed like TextField. */
const DescriptionField = ({
  value,
  onChange,
  label,
  placeholder,
  hint,
}: DescriptionFieldProps) => (
  <label className="flex flex-col gap-1">
    <span className="text-[12px] font-medium text-content">{label}</span>
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={5}
      placeholder={placeholder}
      className="w-full resize-none rounded border border-brand_navy/75 bg-custom-white px-2 py-1.5 text-[12.5px] text-content shadow-[0_1px_2px_rgb(var(--color-brand-navy)/0.08)] transition-colors placeholder:text-content/75 hover:border-brand_navy/50 focus:border-brand_navy focus:outline-none"
    />
    {hint && <span className="text-[11px] text-content/95">{hint}</span>}
  </label>
);

export default DescriptionField;
