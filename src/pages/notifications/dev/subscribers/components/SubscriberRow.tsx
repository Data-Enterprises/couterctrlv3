// Utils
import { formatDate } from "../../../../../utils";
import { personLabel } from "../../utils";

// Interfaces
import type { Subscription } from "../../../../../interfaces/notifications";

// Components
import IconButton from "../../../../../components-dev/IconButton";
import { TrashIcon } from "@heroicons/react/20/solid";

interface SubscriberRowProps {
  row: Subscription;
  /** Its store, Every store or Every company. */
  where: string;
  /** A write on this row is in flight. */
  busy: boolean;
  onToggle: () => void;
  onRemove: () => void;
}

/** One subscriber: who, for which store, since when, On, and remove. */
const SubscriberRow = ({ row, where, busy, onToggle, onRemove }: SubscriberRowProps) => (
  <tr className="hover:bg-fill_soft">
    <td className="cc-td">
      <div className="font-medium text-content">{personLabel(row)}</div>
      <div className="text-[10.5px] text-content/95">{row.email ?? row.username}</div>
    </td>
    <td className={`cc-td ${row.storeid === null ? "font-semibold text-brand_navy" : ""}`}>
      {where}
    </td>
    <td className="cc-td tabular-nums">{formatDate(row.created_at)}</td>
    <td className="cc-td text-center">
      <input
        type="checkbox"
        className="cc-checkbox align-middle"
        checked={row.active}
        disabled={busy}
        onChange={onToggle}
        aria-label={`${row.active ? "Turn off" : "Turn on"} for ${personLabel(row)}, ${where}`}
      />
    </td>
    <td className="cc-td">
      <IconButton
        icon={TrashIcon}
        title="Remove subscription"
        variant="danger"
        onClick={onRemove}
      />
    </td>
  </tr>
);

export default SubscriberRow;
