// Hooks
import { useEffect, useRef } from "react";

// Interfaces
import type { PickUser } from "../../interfaces";

interface UserOptionProps {
  user: PickUser;
  /** The row the arrow keys are on. */
  active: boolean;
  onPick: () => void;
  onHover: () => void;
}

/** One row of the user picker: their name, and their username on the right. */
const UserOption = ({ user, active, onPick, onHover }: UserOptionProps) => {
  const ref = useRef<HTMLDivElement>(null);

  // The arrow keys can move past the visible rows, so the active one is kept in view.
  useEffect(() => {
    if (active) ref.current?.scrollIntoView?.({ block: "nearest" });
  }, [active]);

  return (
    <div
      ref={ref}
      role="option"
      aria-selected={active}
      // Picked on mouse down, before the field's blur closes the list. Kept from
      // the document too: picking removes this row, so a modal's outside-click
      // check would no longer find it inside and would close.
      onMouseDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onPick();
      }}
      onMouseEnter={onHover}
      className={`flex items-baseline justify-between gap-3 px-2 py-1.5 rounded border-l-[3px] cursor-pointer ${
        active ? "cc-row-selected" : "border-transparent hover:bg-fill_soft"
      }`}
    >
      <span className="text-[12.5px] font-semibold text-content truncate">{user.name}</span>
      <span className="font-mono text-[11.5px] text-brand_slate shrink-0">{user.username}</span>
    </div>
  );
};

export default UserOption;
