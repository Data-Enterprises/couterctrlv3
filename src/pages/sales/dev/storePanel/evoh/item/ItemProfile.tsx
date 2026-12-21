// Interfaces
import type { EvohRow } from "../interfaces";

// Components
import DeptShare from "./components/DeptShare";
import ItemHeadline from "./components/ItemHeadline";
import ItemReceivers from "./components/ItemReceivers";
import ItemWeeks from "./components/ItemWeeks";
import ReceivedVsSold from "./components/ReceivedVsSold";

interface ItemProfileProps {
  row: EvohRow;
  /** Every item in the store, for where this one stands in its sub dept. */
  rows: EvohRow[];
  /** Where help points while the item is open, not as it slides away. */
  helpAnchor: string;
  open: boolean;
}

/** One item in the slide-out: what it is worth and why, its 14 days, the
 *  receivers it came in on, and its part of its sub dept. */
const ItemProfile = ({ row, rows, helpAnchor, open }: ItemProfileProps) => (
  <div data-help={open ? helpAnchor : undefined}>
    <ItemHeadline row={row} />
    <ReceivedVsSold row={row} />
    {row.detail && <ItemWeeks row={row} detail={row.detail} />}
    {row.detail && row.detail.receivers.length > 0 && (
      <ItemReceivers row={row} receivers={row.detail.receivers} />
    )}
    <DeptShare row={row} rows={rows} />
  </div>
);

export default ItemProfile;
