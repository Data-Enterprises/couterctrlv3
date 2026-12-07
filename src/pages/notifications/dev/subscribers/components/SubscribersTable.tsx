// Utils
import { whereLabel } from "../../utils";
import { SUBSCRIBER_COLUMNS } from "../utils";

// Interfaces
import type { Subscription } from "../../../../../interfaces/notifications";
import type { Tile } from "../../interfaces";

// Components
import SubscriberRow from "./SubscriberRow";

interface SubscribersTableProps {
  tile: Tile;
  /** The row with a write in flight. */
  busyId: number | null;
  onToggle: (row: Subscription) => void;
  onRemove: (row: Subscription) => void;
}

/** The picked topic's subscribers, one row each, in the server's order: every-store rows first, then by store. */
const SubscribersTable = ({ tile, busyId, onToggle, onRemove }: SubscribersTableProps) => (
  <div className="cc-scroll">
    <table className="w-full text-[12px] text-content">
      <thead className="cc-thead">
        <tr>
          {SUBSCRIBER_COLUMNS.map((c) => (
            <th key={c.id} className={`cc-th cc-caps text-[10.5px] ${c.cls}`}>
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {tile.rows.map((row) => (
          <SubscriberRow
            key={row.id}
            row={row}
            where={whereLabel(row, tile.scope)}
            busy={busyId === row.id}
            onToggle={() => onToggle(row)}
            onRemove={() => onRemove(row)}
          />
        ))}
      </tbody>
    </table>
    {!tile.rows.length ? (
      <div className="px-4 py-8 text-center text-[12px] text-content/95">
        No subscribers yet.
      </div>
    ) : null}
  </div>
);

export default SubscribersTable;
