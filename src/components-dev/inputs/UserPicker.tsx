// Hooks
import { useId, useState } from "react";

// Utils
import { matchUsers } from "../utils";

// Interfaces
import type { PickUser } from "../interfaces";

// Components
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import UserOption from "./components/UserOption";

interface UserPickerProps {
  label: string;
  /** What is in the box: typed, or the username picked. */
  value: string;
  onChange: (value: string) => void;
  /** Who can be picked; null while they load. */
  users: PickUser[] | null;
  placeholder?: string;
}

/**
 * A username box that opens a list of people by name and username, narrowed
 * as you type. Picking one puts their username in the box. Arrow keys move,
 * Enter picks, Escape closes the list. A username typed in full still works.
 */
const UserPicker = ({ label, value, onChange, users, placeholder }: UserPickerProps) => {
  const id = useId();
  const [open, setOpen] = useState<boolean>(false);
  const [active, setActive] = useState<number>(0);

  const shown = matchUsers(users ?? [], value);
  const pick = (username: string) => {
    onChange(username);
    setOpen(false);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, shown.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter" && open && shown[active]) {
      // Picks the row instead of sending the form.
      e.preventDefault();
      pick(shown[active].username);
    } else if (e.key === "Escape" && open) {
      // Closes the list, not the window around it.
      e.stopPropagation();
      setOpen(false);
    }
  };

  return (
    <div className="flex flex-col gap-1 min-w-0">
      <label htmlFor={`${id}-box`} className="text-[12px] font-medium text-content">
        {label}
      </label>
      <div className="relative">
        <span className="flex items-center rounded px-1.5 border border-brand_navy/75 bg-custom-white shadow-[0_1px_2px_rgb(var(--color-brand-navy)/0.08)] hover:border-brand_navy/50 focus-within:border-brand_navy focus-within:shadow-[0_1px_4px_rgb(var(--color-brand-navy)/0.18)] transition-colors">
          <input
            id={`${id}-box`}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            autoComplete="off"
            value={value}
            placeholder={placeholder}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onChange={(e) => {
              onChange(e.target.value);
              setActive(0);
              setOpen(true);
            }}
            onKeyDown={onKey}
            className="bg-transparent text-[12px] text-content placeholder:text-brand_placeholder min-w-0 flex-1 py-1 border-0"
            style={{ outline: "none", WebkitAppearance: "none", boxShadow: "none" }}
          />
          <ChevronDownIcon className="h-4 w-4 text-content/95 shrink-0" aria-hidden="true" />
        </span>
        {open ? (
          <div
            id={`${id}-list`}
            role="listbox"
            aria-label={label}
            className="cc-dropdown left-0 right-0 z-10 max-h-[236px] overflow-y-auto p-1"
          >
            {users === null ? (
              <div className="px-2 py-1.5 text-[12px] text-content/95">Loading users...</div>
            ) : shown.length === 0 ? (
              <div className="px-2 py-1.5 text-[12px] text-content/95">
                Nobody by that name or username.
              </div>
            ) : (
              shown.map((u, i) => (
                <UserOption
                  key={u.username}
                  user={u}
                  active={i === active}
                  onPick={() => pick(u.username)}
                  onHover={() => setActive(i)}
                />
              ))
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default UserPicker;
