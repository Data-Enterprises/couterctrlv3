/** One sortable column of the store picker: its key, its header and any classes the header adds. */
export interface ComparePickerColumn<C extends string> {
  col: C;
  label: string;
  className?: string;
}
