interface ReceiptBarProps {
  read: number;
  total: number;
}

/** How much of the receipts is in, as a bar. */
const ReceiptBar = ({ read, total }: ReceiptBarProps) => (
  <span className="flex-1 h-1 rounded-full overflow-hidden bg-fill_track">
    <span
      className="block h-full bg-brand_navy"
      style={{ width: `${total ? (read / total) * 100 : 0}%` }}
    />
  </span>
);

export default ReceiptBar;
