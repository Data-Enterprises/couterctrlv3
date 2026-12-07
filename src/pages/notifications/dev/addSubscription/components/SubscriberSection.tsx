// Interfaces
import type { PickItem } from "../interfaces";

// Components
import PickList from "./PickList";

interface SubscriberSectionProps {
  items: PickItem[];
  selected: number | null;
  /** What the picked subscriber may get, or null. */
  note: string | null;
  /** The users haven't been read yet. */
  loading: boolean;
  onPick: (id: number) => void;
}

/** Who gets the emails: everyone active with an email that the caller can reach and the tile can go to. */
const SubscriberSection = ({
  items,
  selected,
  note,
  loading,
  onPick,
}: SubscriberSectionProps) => (
  <div>
    <PickList
      label="Subscriber"
      items={items}
      selected={selected}
      onPick={onPick}
      placeholder="Search name or email…"
      empty={loading ? "Loading users…" : "Nobody can get this one."}
    />
    <div className="text-[11px] text-content/95 mt-1 min-h-[16px]">{note}</div>
  </div>
);

export default SubscriberSection;
